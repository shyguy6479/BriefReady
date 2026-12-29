"""Provider boundary tests. No Google traffic and no real API credentials."""
import asyncio
import json
import unittest
from unittest.mock import AsyncMock, patch
import httpx
from api import analyze as service
from serve import app

TEXT = "A mobile app. Maybe add library holds."
GOOD = {"key":"deliverable", "status":"Confirmed", "quote":"mobile app", "question":""}


def raw(rows):
    return json.dumps({"findings": rows})


def event(text="", reason=None):
    candidate = {"content": {"parts": [{"text":text}]}}
    if reason:
        candidate["finishReason"] = reason
    return "data: " + json.dumps({"candidates": [candidate]}) + "\n\n"


def complete():
    data = raw([GOOD])
    return httpx.Response(200, text=event(data[:15])+event(data[15:])+event(reason="STOP"))


class ApiTest(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        service.calls.clear()
        self.settings = patch.object(service, "setting", side_effect=lambda k:"test-only" if k=="GEMINI_API_KEY" else "")
        self.settings.start()
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://testserver")

    async def asyncTearDown(self):
        await self.client.aclose()
        self.settings.stop()

    async def submit(self, **body):
        return await self.client.post("/api/analyze", json=body or {"text":TEXT})

    async def test_status_and_secret_isolation(self):
        status = await self.client.get("/api/analyze")
        self.assertTrue(status.json()["configured"])
        self.assertNotIn("test-only",status.text)
        for path in ("/.env", "/api/analyze.py", "/.git/config", "/serve.py"):
            self.assertEqual((await self.client.get(path)).status_code,404)

    async def test_invalid_input(self):
        with patch.object(service,"generate") as mock:
            for text in (" ", "x"*6001, 3, None):
                self.assertEqual((await self.submit(text=text)).status_code,400)
            self.assertEqual((await self.submit(text=TEXT, system="override")).status_code,400)
            self.assertEqual((await self.submit(text="a"*50000)).status_code,413)
            mock.assert_not_awaited()

    async def test_foreign_origin(self):
        req=await self.client.post("/api/analyze",headers={"Origin":"https://unrelated.example"},json={"text":TEXT})
        self.assertEqual(req.status_code,403)

    async def test_no_key(self):
        with patch.object(service,"setting", return_value=""):
            self.assertEqual((await self.submit()).json(),{"error":"not_configured"})

    async def provider(self, handler):
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        self.addAsyncCleanup(client.aclose)
        with patch.object(app.state, "provider", client, create=True):
            return await self.submit(text=TEXT)

    async def test_provider_request(self):
        def intercept(request):
            self.assertEqual(str(request.url),service.URL)
            self.assertNotIn("test-only",str(request.url))
            self.assertEqual(request.headers["x-goog-api-key"],"test-only")
            body=json.loads(request.content)
            self.assertEqual(body["contents"][0]["parts"][0]["text"],TEXT)
            self.assertIn("responseJsonSchema",body["generationConfig"])
            return complete()
        r=await self.provider(intercept)
        self.assertEqual(r.json()["findings"],[GOOD])
        self.assertIn("attempts=1",r.headers["server-timing"])

    async def test_retry_on_stall_or_partial_disconnect(self):
        for failure in (httpx.ReadTimeout("stall"),httpx.ConnectError("network"),
                        httpx.Response(503), httpx.Response(200,text=event("partial"))):
            handler=AsyncMock(side_effect=[failure,complete()])
            r=await self.provider(handler)
            self.assertEqual(handler.await_count,2)
            self.assertEqual(r.json()["findings"],[GOOD])
            self.assertIn("attempts=2",r.headers["server-timing"])
            self.assertEqual(handler.await_args_list[0].args[0].content,
                             handler.await_args_list[1].args[0].content)
            self.assertEqual([c.args[0].extensions["timeout"]["read"]
                              for c in handler.await_args_list],[6,11])

    async def test_no_retry_for_quota_refusal_or_truncation(self):
        for response,status in [(httpx.Response(429),429),(httpx.Response(403),502),
                (httpx.Response(503,headers={"Retry-After":"40"}),502),
                (httpx.Response(200,text=event(raw([GOOD]),"MAX_TOKENS")),502),
                (httpx.Response(200,text=event(raw([GOOD]),"SAFETY")),502),
                (httpx.Response(200,text=event("bad json","STOP")),502)]:
            handler=AsyncMock(return_value=response)
            r=await self.provider(handler)
            self.assertEqual(r.status_code,status)
            self.assertNotIn("findings",r.json())
            handler.assert_awaited_once()

    async def test_retry_and_time_bounds(self):
        handler=AsyncMock(side_effect=httpx.ReadTimeout("stall"))
        r=await self.provider(handler)
        self.assertEqual((handler.await_count,r.status_code,len(service.calls)),(2,504,2))
        async def hang(request):
            await asyncio.sleep(5)
        with patch.object(service,"MAX_ANALYSIS_SECONDS",0.025):
            r=await self.provider(hang)
        self.assertEqual(r.status_code,504)

    async def test_warm_pool_closes(self):
        async with service.lifespan(app):
            pool=app.state.provider
            self.assertFalse(pool.is_closed)
        self.assertTrue(pool.is_closed)
        self.assertFalse(hasattr(app.state,"provider"))

    async def test_question_field_required(self):
        item={k:v for k,v in GOOD.items() if k!="question"}
        with self.assertRaises(ValueError):
            service.checked_findings(TEXT,raw([item]))
        fields = service.CONFIG["responseJsonSchema"]["properties"]["findings"]["items"]
        self.assertIn("question",fields["required"])

    async def test_unquoted_facts(self):
        obj=service.checked_findings(TEXT,raw([GOOD,dict(GOOD,quote="₹500")]))
        self.assertEqual(obj["discarded"],1)
        self.assertEqual(obj["findings"],[GOOD])
        with self.assertRaises(ValueError):
            service.checked_findings(TEXT,raw([dict(GOOD,quote="fiction")]))

    async def test_schema(self):
        for wrong in [raw([dict(GOOD,key="admin")]),raw([dict(GOOD,status="Likely")]),
                      raw([dict(GOOD,extra="surprise")])]:
            with self.assertRaises(ValueError):
                service.checked_findings(TEXT,wrong)

    async def test_dangerous_question_dropped(self):
        row=dict(GOOD,status="Unclear",question="What is your password?")
        self.assertEqual(service.checked_findings(TEXT,raw([row]))["findings"][0]["question"],"")

    async def test_provider_errors(self):
        request=httpx.Request("POST",service.URL)
        for failure,expected in [(ValueError("test-only"),"evidence"),(TimeoutError(),"timeout"),
                (httpx.HTTPStatusError("test-only",request=request,response=httpx.Response(429)),"quota"),
                (httpx.HTTPStatusError("test-only",request=request,response=httpx.Response(403)),"provider")]:
            with patch.object(service,"generate",new=AsyncMock(side_effect=failure)):
                response=await self.submit()
                self.assertEqual(response.json(),{"error":expected})
                self.assertEqual(response.headers["cache-control"],"no-store")

    async def test_limit(self):
        with patch.object(service,"generate",new=AsyncMock(return_value={"ok":True})):
            for i in range(12):
                self.assertEqual((await self.submit()).status_code,200)
            self.assertEqual((await self.submit()).status_code,429)

    async def test_retry_respects_cap_and_disconnect(self):
        for disconnected in (True, False):
            service.calls.clear()
            if not disconnected:
                for _ in range(11):
                    self.assertTrue(service.reserve_attempt())
            handler=AsyncMock(side_effect=httpx.ReadTimeout("no headers"))
            with patch.object(service.Request, "is_disconnected", return_value=disconnected):
                r=await self.provider(handler)
            self.assertIn(r.status_code,(502,504))
            handler.assert_awaited_once()
            self.assertLessEqual(len(service.calls),12)

    async def test_long_message_preserves_all_input_and_output_budget(self):
        text=TEXT.ljust(6000, "!")
        def handler(request):
            payload=json.loads(request.content)
            self.assertEqual(payload["contents"][0]["parts"][0]["text"],text)
            self.assertEqual(payload["generationConfig"]["maxOutputTokens"],6144)
            self.assertEqual(request.extensions["timeout"]["read"],9)
            return complete()
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            result=await service.with_retry(client,text,"mock",None)
        self.assertEqual(result["findings"],[GOOD])

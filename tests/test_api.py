"""Provider boundary tests. No Google traffic and no real API credentials."""
import json
import unittest
from unittest.mock import AsyncMock, patch
import httpx
from api import analyze as service
from serve import app

TEXT = "A mobile app. Maybe add library holds."
GOOD = {"key":"deliverable", "status":"Confirmed", "quote":"mobile app", "question":""}


def candidate(rows, reason="STOP"):
    return {"candidates":[{"finishReason":reason,"content":{"parts":[
        {"text":json.dumps({"findings":rows})}
    ]}}]}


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

    async def test_provider_request(self):
        async def intercept(client, url, **kwargs):
            self.assertTrue(url.startswith("https://generativelanguage.googleapis.com/"))
            self.assertNotIn("test-only",url)
            self.assertEqual(kwargs["headers"]["x-goog-api-key"],"test-only")
            body=kwargs["json"]
            self.assertEqual(body["contents"][0]["parts"][0]["text"],TEXT)
            self.assertIn("responseJsonSchema",body["generationConfig"])
            return httpx.Response(200, json=candidate([GOOD]),request=httpx.Request("POST",url))
        with patch.object(httpx.AsyncClient,"post",intercept):
            result=await service.generate(TEXT, "test-only")
        self.assertEqual(result["findings"],[GOOD])

    async def test_unquoted_facts(self):
        obj=service.validated(TEXT,candidate([GOOD,dict(GOOD,quote="₹500")]))
        self.assertEqual(obj["discarded"],1)
        self.assertEqual(obj["findings"],[GOOD])
        with self.assertRaises(ValueError):
            service.validated(TEXT,candidate([dict(GOOD,quote="fiction")]))

    async def test_schema_and_truncation(self):
        for wrong in [candidate([dict(GOOD,key="admin")]),candidate([dict(GOOD,status="Likely")]),
                      candidate([dict(GOOD,extra="surprise")]),candidate([GOOD],"MAX_TOKENS")]:
            with self.assertRaises(ValueError):
                service.validated(TEXT,wrong)

    async def test_dangerous_question_dropped(self):
        row=dict(GOOD,status="Unclear",question="What is your password?")
        self.assertEqual(service.validated(TEXT,candidate([row]))["findings"][0]["question"],"")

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

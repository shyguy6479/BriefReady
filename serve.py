"""Local demo. Only public assets and the API are served, never the .env file."""
from fastapi import HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from api.analyze import ROOT, app

app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1","localhost","testserver"])
app.mount("/assets", StaticFiles(directory=ROOT / "assets"), name="assets")


@app.get("/")
async def home():
    return FileResponse(ROOT / "index.html")


@app.get("/{filename}")
async def public(filename: str):
    if filename not in {"style.css", "index.html", "analyzer.js", "app.js"}:
        raise HTTPException(404)
    return FileResponse(ROOT / filename)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8765, access_log=False)

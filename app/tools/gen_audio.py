import json,io,os,sys,hashlib,asyncio,re
import edge_tts
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,"assets","audio")
VOICE="zh-CN-XiaoxiaoNeural"
def key(text): return hashlib.md5(text.encode("utf-8")).hexdigest()[:16]
def collect():
    texts=set()
    E=json.load(io.open(os.path.join(ROOT,"data","base.json"),encoding="utf-8"))
    for e in E:
        texts.add(e["char"])
        for c in e["compounds"]: texts.add(c["zh"].split("(")[0].split("（")[0].split(";")[0].split("；")[0].strip())
        if e["example"]["zh"]: texts.add(e["example"]["zh"])
    ed=os.path.join(ROOT,"data","enrich")
    if os.path.isdir(ed):
        for f in os.listdir(ed):
            if f.endswith(".json"):
                try: P=json.load(io.open(os.path.join(ed,f),encoding="utf-8"))
                except Exception as ex: print("skip",f,ex); continue
                for e in P:
                    for k in ("meaning_zh","etymology_zh","mnemonic_zh"):
                        if e.get(k): texts.add(e[k].strip())
                    for x in e.get("extra_examples",[]): texts.add(x["zh"])
                    for c in e.get("compounds",[]): texts.add(c["zh"].split("(")[0].split("（")[0].split(";")[0].split("；")[0].strip())
    pj=os.path.join(ROOT,"data","pinyin.json")
    if os.path.exists(pj):
        P=json.load(io.open(pj,encoding="utf-8"))
        for c in P["cells"].values():
            for v in c["t"].values(): texts.add(v["c"])
        texts.update(P["extra"].keys())
    # radicals page: radical, example characters, words and the example sentence
    rj=os.path.join(ROOT,"data","radicals.json")
    if os.path.exists(rj):
        for r in json.load(io.open(rj,encoding="utf-8"))["radicals"]:
            texts.add(r["char"])
            for x in r["examples"]: texts.add(x["char"])
            for w in r["words"]: texts.add(w["zh"])
            if r.get("sentence",{}).get("zh"): texts.add(r["sentence"]["zh"])
    return sorted(t for t in texts if t and re.search(r"[\u4e00-\u9fff]",t))
async def one(sem,text):
    path=os.path.join(OUT,key(text)+".mp3")
    if os.path.exists(path) and os.path.getsize(path)>500: return True
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text,VOICE,rate="-10%").save(path); return True
            except Exception as ex:
                await asyncio.sleep(2*(attempt+1))
        print("FAIL",text); return False
async def main():
    texts=collect(); print("texts:",len(texts),flush=True)
    sem=asyncio.Semaphore(6); done=0
    tasks=[one(sem,t) for t in texts]
    for i in range(0,len(tasks),120):
        r=await asyncio.gather(*tasks[i:i+120]); done+=sum(r); print("progress",i+len(r),"/",len(tasks),flush=True)
    json.dump({t:key(t) for t in texts},io.open(os.path.join(ROOT,"data","audio_index.json"),"w",encoding="utf-8"),ensure_ascii=False)
    print("done",done)
asyncio.run(main())

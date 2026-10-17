import json, os

filer = sorted(f for f in os.listdir("files/prosjekter") if f.endswith(".md"))

with open("files/liste.json", "w", encoding="utf-8") as ut:
    json.dump(filer, ut)
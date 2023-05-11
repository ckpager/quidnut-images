#!/usr/bin/env python
# -*- coding:utf-8 -*-
import json
from PIL import Image, IptcImagePlugin
from pathlib import Path


def main():
    photo_dir = Path("E:/23-05-valencia")
    photo_file_list = photo_dir.glob("*.JPG")
    captions={}

    for photo_file_name in photo_file_list:
        mydescription=""
        im = Image.open(photo_file_name)
        iptc = IptcImagePlugin.getiptcinfo(im)
        if iptc and (testd := iptc.get((2, 120))):
            captions[photo_file_name.name] = testd.decode()
    with open(photo_dir / "captions.json","w") as f:
        json.dump({"captions": captions}, f, indent=4)

if __name__ == "__main__":
    main()

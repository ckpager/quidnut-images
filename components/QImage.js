import Link from '/src/Link';
import { CldImage } from 'next-cloudinary';

import { AdvancedImage } from '@cloudinary/react';
import { Cloudinary } from '@cloudinary/url-gen';
import { scale } from "@cloudinary/url-gen/actions/resize";

const cld = new Cloudinary({
    cloud: {
        cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    },
    // url: {
    //     secure: true // force https
    // }
});

console.log(cld)
export default function QImage(props) {
    console.log("props:", props)
    const { item } = props

    // const thumb = cld.image(info.public_id).resize(scale().width(200));
    // const img = cld.image(item.public_id).resize(scale().width(1600));
    const size = `${item.width}-${item.height}`
    // console.log(img.toURL())

    return (
        <CldImage
            height={item.scaledHeight}
            width={item.scaledWidth}
            src={item.public_id}
            alt="alt"
        ></CldImage>
    )
}

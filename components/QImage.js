import { CldImage } from 'next-cloudinary';

export default function QImage() {
    return (
        <CldImage
            width="250"
            height="250"
            src="https://res.cloudinary.com/ckpager/image/upload/v1683130549/samples/animals/reindeer.jpg">
        </CldImage>
    )
}

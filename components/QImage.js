import { CldImage } from 'next-cloudinary';

export default function QImage() {
    return (
        <CldImage
            width="250"
            height="250"
            crop="thumb"
            src="https://res.cloudinary.com/dmnsrd3je/image/upload/v1683130549/samples/animals/cat.jpg">
        </CldImage>
    )
}

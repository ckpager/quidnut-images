import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import Radio from '@mui/material/Radio';
import { CldImage } from 'next-cloudinary';

export default function UploadThumb({ item, coverPhoto, setCoverPhoto }) {

    return (
        <ImageListItem
            key={item.name}
            sx={{ width: 180 }}>
            <CldImage
                height={180}
                width={180}
                crop="thumb"
                src={item.public_id}
                loading="lazy"
                alt={item.name}
                onClick={(event) => setCoverPhoto(event.target.alt)}
            />
            <ImageListItemBar
                title={item.name}
                subtitle={item.caption}
                position="below"
                actionIcon={
                    <Radio
                        checked={coverPhoto === item.name}
                        onChange={(event) => setCoverPhoto(event.target.value)}
                        value={item.name}
                        name="uploadRadioButtons"
                        inputProps={{ 'aria-label': item.name }}
                    />
                }
            />
        </ImageListItem>
    )
}

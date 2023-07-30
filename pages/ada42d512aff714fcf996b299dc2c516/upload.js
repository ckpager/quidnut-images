import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import UploadThumb from '/components/UploadThumb';
import { normalizedCompare } from 'src/utils';

import { Container, Box, Button, Checkbox, TextField, ImageList, Typography, FormGroup, FormControlLabel } from '@mui/material'
import { LoadingButton } from '@mui/lab';

export default function Upload({ albums }) {
    const [images, setImages] = useState([]);
    const addImage = (image) => {
        setImages((orig) => {
            [...orig, image].sort((a, b) =>
                normalizedCompare(a.original_filename, b.original_filename))
        })
    }

    // Form fields
    const [album, setAlbum] = useState("")
    const [slug, setSlug] = useState("")
    const [description, setDescription] = useState("")
    const [jsonUploading, setJSONUploading] = useState(false);
    const [coverPhoto, setCoverPhoto] = useState("");
    const [isPublicAlbum, setIsPublicAlbum] = useState(true);

    const cloudinaryRef = useRef();
    const widgetRef = useRef();

    useEffect(() => {
        cloudinaryRef.current = window.cloudinary;
        widgetRef.current = cloudinaryRef.current.createUploadWidget({
            sources: ['local'],
            cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
            uploadPreset: "ml_default",
        }, (error, result) => {
            if (!error && result) {
                if (result.event === "success") {
                    console.log("***Add image", result.info)
                    addImage(result.info);
                }
            }
        })
    }, [])

    const openUploader = (upload_folder) => {
        widgetRef.current.update({ folder: `albums/${upload_folder}` })
        widgetRef.current.open()
    }

    const uploadInfoJSON = (images, album, slug, description, coverPhoto) => {
        var captions = Object.fromEntries(images.map((i) => [i.original_filename.toLowerCase(), (
            i.image_metadata && (
                i.image_metadata["Caption-Abstract"] ||
                i.image_metadata.Description ||
                i.image_metadata.ImageDescription
            )
        ) || ""]))
        var info = {
            'display_name': album,
            'description': description,
            'cover_photo': coverPhoto,
            'captions': captions,
            'is_public_album': isPublicAlbum
        }

        setJSONUploading(true)
        fetch(`/api/ada42d512aff714fcf996b299dc2c516/upload/${slug}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(info),
        })
            .then(() => setJSONUploading(false))
            .catch(err => { console.log(err); setJSONUploading(false) })
    }

    return (
        <Container maxWidth="md">
            <Box sx={{ my: 8 }}>

                <Head>
                    <script src="https://upload-widget.cloudinary.com/global/all.js" type="text/javascript">  
                    </script> 
                    <title>Upload: Quidnut Photos</title>
                </Head>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        label="Album display name"
                        id="album-name"
                        helperText="Ex: Burma Feb 23"
                        value={album}
                        onChange={(e) => setAlbum(e.target.value)}
                    />
                </Box>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        label="Album folder filename"
                        id="folder-slug"
                        helperText="Ex: 23-02-burma then 23-02-z-laos"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    />
                </Box>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        multiline
                        minRows={3}
                        label="Optional description"
                        id="album-description"
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </Box>

                <Box mt={3}>
                    <FormGroup>
                        <FormControlLabel
                            control={<Checkbox checked={isPublicAlbum} />}
                            onChange={(event) => setIsPublicAlbum(event.target.checked)}
                            label="Show on index page"
                        />
                    </FormGroup>
                </Box>

                <Box mt={3}>
                    <Button
                        variant='contained'
                        onClick={() => openUploader(slug)}
                        disabled={album === "" || slug === ""}
                    >
                        Upload images
                    </Button>
                </Box>
            </Box>

            <Typography variant='h4'>Choose cover image:</Typography>
            <Box mt={3}>
                <LoadingButton
                    variant='contained'
                    onClick={() => uploadInfoJSON(images, album, slug, description, coverPhoto)}
                    disabled={images.length === 0 || !coverPhoto || coverPhoto.length === 0}
                    loading={jsonUploading}
                >
                    Create info.json
                </LoadingButton>
            </Box>

            <ImageList cols={4} rowHeight={210} sx={{ width: 700, height: 450 }}>
                {images.map((item, index) =>
                    <UploadThumb
                        item={item}
                        key={index}
                        coverPhoto={coverPhoto}
                        setCoverPhoto={setCoverPhoto}
                    />)}
            </ImageList>
        </Container>
    )
}

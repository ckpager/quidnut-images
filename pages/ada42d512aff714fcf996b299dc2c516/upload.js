import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import UploadThumb from '/components/UploadThumb';
import { normalizedCompare } from 'src/utils';

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Container from "@mui/material/Container";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import Grid from "@mui/material/Grid";
import ImageList from "@mui/material/ImageList";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import LoadingButton from '@mui/lab/LoadingButton';

import SearchIcon from '@mui/icons-material/Search';

export default function Upload({ albums }) {
    const [images, setImages] = useState([]);
    const addImage = (image) => {
        setImages((orig) => {
            var out = [...orig]
            let item = {
                name: image.original_filename,
                sortable_name: image.original_filename.toLowerCase(),
                public_id: image.public_id,
                caption: (image.image_metadata && (
                    image.image_metadata["Caption-Abstract"] ||
                    image.image_metadata.Description ||
                    image.image_metadata.ImageDescription
                )) || ""
            }

            if (!orig.includes(item)) {
                out = [...orig, item].sort((a, b) =>
                    normalizedCompare(a.sortable_name, b.sortable_name))
            }
            
            return out
        })
    }

    // Form fields
    const [album, setAlbum] = useState("")
    const [slug, setSlug] = useState("")
    const [description, setDescription] = useState("")
    const [jsonUploading, setJSONUploading] = useState(false);
    const [coverPhoto, setCoverPhoto] = useState("");
    const [isPublicAlbum, setIsPublicAlbum] = useState(true);
    const [searchFilter, setSearchFilter] = useState("");

    const cloudinaryRef = useRef();
    const widgetRef = useRef();

    useEffect(() => {
        console.log(`Creating upload widget. Cloud name: "${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}"`);
        console.log(`API KEY: "${process.env.CLOUDINARY_KEY}"`);
        console.log(`API SECRET: "${process.env.CLOUDINARY_SECRET}"`);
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
        var captions = Object.fromEntries(images.map((i) => [i.sortable_name, i.caption]))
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

    const imageMatches = (image, query) => 
        image.sortable_name.includes(searchFilter) ||
        image.caption.toLowerCase().includes(searchFilter)

    return (
        <Container maxWidth="md">
            <Head>
                <script src="https://upload-widget.cloudinary.com/global/all.js" type="text/javascript">  
                </script> 
                <title>Upload: Quidnut Photos</title>
            </Head>

            <Box sx={{ my: 8 }}>

                <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}>
                    <Grid item xs={4} sm={4} md={4}>
                        <TextField
                            variant='outlined'
                            label="Album display name"
                            id="album-name"
                            helperText="Ex: Burma Feb 23"
                            value={album}
                            onChange={(e) => setAlbum(e.target.value)}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={4} sm={4} md={4}>
                        <TextField
                            variant='outlined'
                            label="Album folder filename"
                            id="folder-slug"
                            helperText="Ex: 23-02-burma then 23-02-z-laos"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value.toLowerCase())}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={4} sm={4} md={4}>
                        <TextField
                            variant='outlined'
                            multiline
                            minRows={2}
                            label="Optional description"
                            id="album-description"
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={4} sm={4} md={4}>
                        <FormGroup>
                            <FormControlLabel
                                control={<Checkbox checked={isPublicAlbum} />}
                                onChange={(event) => setIsPublicAlbum(event.target.checked)}
                                label="Show on index page"
                            />
                        </FormGroup>
                    </Grid>

                </Grid>
                <Button
                    variant='contained'
                    onClick={() => openUploader(slug)}
                    disabled={album === "" || slug === ""}
                >
                    Upload images
                </Button>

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
                <TextField
                    variant='standard'
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon />
                            </InputAdornment>
                        )
                    }}
                    sx={{
                        float: "right",
                        width: "10rem"
                    }}
                    disabled={images.length === 0}
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value.toLowerCase())}
                    placeholder='Name or caption'
                />
            </Box>

            <ImageList cols={4} rowHeight={240} sx={{ width: '100%', height: 450 }}>
                {images.filter((item) => imageMatches(item, searchFilter))
                    .map((item, index) =>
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

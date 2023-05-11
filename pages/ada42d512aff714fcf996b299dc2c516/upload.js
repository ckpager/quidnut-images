import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'

import exifr from 'exifr/dist/full.esm.mjs'

import { Container, Box, Button, TextField, FormControl, Input, InputLabel, FormHelperText } from '@mui/material'

export default function Upload({ albums }) {
    const [disabled, setDisabled] = useState(true);
    const cloudinaryRef = useRef();
    const widgetRef = useRef();

    const prepareUploadParams = (cb, params) => {
        params = [].concat(params);  //params can be a single object or an array of objects
        console.log("prepareUploadParams:", cb, params)
        // Promise.all(params.map((req) =>
        //     makeAjaxRequest("https://mysite.example.com/prepare", req)
        //         .then((response) => Object.assign({
        //             signature: response.signature,
        //             apiKey: response.api_key,
        //         }, response.upload_params))
        // ))
        //     .then((results) =>
        //         cb(results.length === 1 ? results[0] : results));
    }

    useEffect(() => {
        cloudinaryRef.current = window.cloudinary;
        widgetRef.current = cloudinaryRef.current.createUploadWidget({
            sources: ['local'],
            cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
            uploadPreset: "ml_default",
            // prepareUploadParams: prepareUploadParams // TODO: Doesn't work yet
        }, (error, result) => {
            console.log(result)
        })
    }, [])

    const openUploader = (upload_folder) => {
        widgetRef.current.update({ folder: upload_folder })
        widgetRef.current.open()
    }

    return (
        <Container maxWidth="md">
            <Box sx={{ my: 8 }}>

                <Head>
                    <script src="https://upload-widget.cloudinary.com/global/all.js" type="text/javascript">  
                    </script> 
                </Head>

                <Box mt={3}>
                    <TextField variant='outlined' label="Album name" id="album-name" />
                </Box>

                <Box mt={3}>
                    <TextField variant='outlined' label="Folder slug" id="folder-slug" helperText="Cloudinary folder name and website album URL slug" />
                </Box>

                <Box mt={3}>
                    <TextField variant='outlined' multiline minRows={3} label="Album description" id="album-description" />
                </Box>


                <Box mt={3}>
                    <Button variant='contained' onClick={() => openUploader('testing')}>
                        Upload
                    </Button>
                </Box>
            </Box>

        </Container>
    )
}

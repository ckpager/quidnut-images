import * as React from 'react';
import { v2 as cloudinary } from 'cloudinary'

import Link from '/src/Link';
import QImageThumb from '/components/QImageThumb';

import {
  Box,
  Container,
  Typography
} from "@mui/material";

import LightGallery from 'lightgallery/react';

// import styles
import 'lightgallery/scss/lightgallery.scss';
import 'lightgallery/scss/lg-zoom.scss';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';

export default function Index({ albums }) {
  const onInit = () => {
    console.log('lightGallery has been initialized');
  };

  const items = albums.map(a => <li key={`${a.name}`}><Link href={`/${a.path}`}>{a.name}</Link></li>)

  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 8 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Chet Is Going Places
        </Typography>
        <ul>
          {items}
        </ul>
      </Box>
    </Container>
  );
}

export async function getStaticProps({ params }) {
  // Maybe needed, maybe not?
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET,
    secure: true
  })

  let albums = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)

  // // 1. Fetch cover images
  // let images = await cloudinary.api.resources({
  //   type: 'upload',
  //   resource_type: 'image',
  //   prefix: `albums/${params.slug}`
  // }).then(resp => resp.resources)
  // console.log("images fetched");

  // // 2. Fetch info.json
  // let info_url = await cloudinary.api.resources({
  //   type: 'upload',
  //   resource_type: 'raw',
  //   prefix: `albums/${params.slug}`
  // }).then(resp => resp.resources[0].secure_url)
  // console.log(`JSON ${info_url}`)

  // let info = await fetch(info_url).then(resp => resp.json())
  // console.log(info)

  return {
    props: {
      albums: albums
    }
  }
}

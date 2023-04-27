import * as React from 'react';
import ProTip from '/src/ProTip';
import Link from '/src/Link';
import Image from 'next/image';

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

export default function Index() {
  const onInit = () => {
    console.log('lightGallery has been initialized');
  };
  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 8 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Chet Is Going Places
        </Typography>
        <LightGallery
          onInit={onInit}
          speed={500}
          plugins={[lgThumbnail, lgZoom]}
        >
          <Link href="galleries/2022-china/img1.jpg" color="secondary">
            <Image height="250" width="250" alt="Pretty horsies" src="/galleries/2022-china/thumbs/img1.jpg" />
          </Link>
          <Link href="galleries/2022-china/img2.jpg" color="secondary">
            <Image height="250" width="250" alt="This long corridor had incredible arabesque decoration on the arches and columns" src="/galleries/2022-china/thumbs/img2.jpg" />
          </Link>
          <Link href="galleries/2022-china/img3.jpg" color="secondary">
            <Image height="250" width="250" alt="Mount Fuji" src="/galleries/2022-china/thumbs/img3.jpg" />
          </Link>
          <Link href="galleries/2022-china/img4.jpg" color="secondary">
            <Image height="250" width="250" alt="Cloudy peak" src="/galleries/2022-china/thumbs/img4.jpg" />
          </Link>
        </LightGallery>
      </Box>
    </Container>

  );
}

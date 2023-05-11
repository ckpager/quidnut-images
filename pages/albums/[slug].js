import * as React from 'react';
import { v2 as cloudinary } from 'cloudinary'

import Link from '/src/Link';
import QImage from '/components/QImage';

import {
	Box,
	Container,
	Typography
} from "@mui/material";

import { Gallery } from "react-grid-gallery";

import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";

export default function Album({ slug, info, images }) {
	const [index, setIndex] = React.useState(-1);
	const captionsRef = React.useRef(null);

	console.log("info is:", info)
	console.log("images is:", images)
	var items = []
	for (let image of images) {
		items.push(<QImage info={image} />)
	}
	// const imageList = images.map(({ width, height, secure_url }) => { return { src: secure_url, width, height } })
	// console.log("*****", QImage, imageList)

	const slides = images.map(({ secure_url, width, height, filename }) => ({
		src: secure_url,
		width,
		height,
		description: info.captions[filename + ".JPG"]
	}));
	console.log("*****", slides)

	const handleClick = (index, item) => setIndex(index);

	return (
		<Container maxWidth="md">
			<Box sx={{ my: 8 }}>
				<Link href="/">← Back</Link>	
				<Typography variant="h4" component="h1" gutterBottom>
					{info.display_name}
				</Typography>
				<Typography>
					{info.description}
				</Typography>
				<Gallery images={images} thumbnailImageComponent={QImage} enableImageSelection={false} onClick={handleClick} />
				<Lightbox
					plugins={[Captions]}
					captions={{ ref: captionsRef, descriptionTextAlign: 'center' }}
					slides={slides}
					open={index >= 0}
					index={index}
					close={() => setIndex(-1)}
				/>
			</Box>
		</Container>
	);
}

export async function getStaticPaths() {
	cloudinary.config({
		cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
		api_key: process.env.CLOUDINARY_KEY,
		api_secret: process.env.CLOUDINARY_SECRET,
		secure: true
	})

	let folders = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)

	const paths = folders.map(folder => { return { params: { slug: folder.name } } })
	console.log(paths)
	
	return {
		paths: paths,
		fallback: false // Other routes should 404
	}
}

export async function getStaticProps({ params }) {
	// 1. Fetch all images
	let images = await cloudinary.search
		.expression(`type=upload AND folder=albums/${params.slug} AND resource_type=image`)
		.sort_by('filename', 'asc')
		.max_results(500)
		.execute()
		.then(resp => resp.resources)

	console.log(`images fetched: ${images.length}`);

	// 2. Fetch info.json
	const expr = `public_id=albums/${params.slug.toLowerCase()}/info.json`
	console.log(expr)
	let info_url = await cloudinary.search
		.expression(expr)
		.max_results(1)
		.execute()
		.then(resp => resp.resources[0].secure_url)  

	console.log(`JSON ${info_url}`)

	let info = await fetch(info_url).then(resp => resp.json())

	return {
		props: {
			slug: params.slug,
			info: info,
			images: images
		}
	}
}

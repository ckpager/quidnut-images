import * as React from 'react';
import { v2 as cloudinary } from 'cloudinary'
import { useRouter } from 'next/router'
import Head from 'next/head'

import Link from '/src/Link';
// import QImage from '/components/QImage';

import {
	Box,
	Container,
	Typography
} from "@mui/material";

import PhotoAlbum from "react-photo-album";

import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/captions.css";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/plugins/counter.css";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Zoom from "yet-another-react-lightbox/plugins/zoom";



export default function Album({ slug, info, images }) {
	const router = useRouter();
	const photoNum = parseInt(router.asPath.split('#')[1] || '-1');

	const [index, setIndex] = React.useState(photoNum);
	const captionsRef = React.useRef(null);
	const fullscreenRef = React.useRef(null);
	const slideshowRef = React.useRef(null);
	const zoomRef = React.useRef(null);

	//
	// Show the index of the visible slide as a hash in the URL
	// Use "replace" so the URL change doesn't get added to the history.
	//
	React.useEffect(() => {
		const { asPath } = router
		let [pathRoot, pathHash = ''] = asPath.split('#')
		let options = { shallow: true, scroll: false }

		if (index == -1) {
			router.replace({ pathname: pathRoot, hash: '' }, undefined, options)
		} else {
			router.replace({ pathname: pathRoot, hash: `${index}` }, undefined, options)
		}
	}, [index])


	//
	// Generate array of lightbox slides
	//
	const slides = images.map(({ src, width, height, filename, title }) => ({
		src,
		width,
		height,
		description: title
	}));

	return (
		<>
			<Head>
				<title>{`${info.display_name} : Quidnut Photos`}</title>
			</Head>
			<Container maxWidth="md">
				<Box sx={{ my: 8 }}>
					<Link href="/">← Back</Link>	
					<Typography variant="h4" component="h1" gutterBottom>
						{info.display_name}
					</Typography>
					<Typography>
						{info.description}
					</Typography>
					<PhotoAlbum
						layout="rows"
						photos={images}
						spacing={3}
						onClick={({ index }) => setIndex(index)}
					/>
					<Lightbox
						controller={{ closeOnPullDown: true }}
						plugins={[Captions, Counter, Fullscreen, Zoom, Slideshow]}
						captions={{ descriptionTextAlign: "start", ref: captionsRef, showToggle: true }}
						slides={slides}
						open={index >= 0}
						carousel={{ finite: true, padding: "5px" }}
						index={index}
						close={() => setIndex(-1)}
						on={{ view: ({ index }) => setIndex(index) }}

						slideshow={{ ref: slideshowRef }}
						on={{
							click: () => {
								(slideshowRef.current?.playing
									? slideshowRef.current?.pause
									: slideshowRef.current?.play)?.();
							},
						}}

						zoom={{ ref: zoomRef }}
						on={{
							click: () => zoomRef.current?.zoomIn()
						}}

					/>
				</Box>
			</Container>
		</>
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
	// 1a. Fetch all images
	let fetchedImages = await cloudinary.search
		.expression(`type=upload AND folder=albums/${params.slug} AND resource_type=image`)
		.sort_by('filename', 'asc')
		.max_results(500)
		.execute()
		.then(resp => resp.resources)

	// console.log(`images fetched: ${fetchedImages.length}`);
	

	// 2. Fetch info.json
	const expr = `public_id=albums/${params.slug.toLowerCase()}/info.json`
	console.log(expr)
	let info_url = await cloudinary.search
		.expression(expr)
		.max_results(1)
		.execute()
		.then(resp => resp.resources[0].secure_url)  

	// console.log(`JSON ${info_url}`)

	let info = await fetch(info_url).then(resp => resp.json())

	// 3. Create photo gallery array with srcSet for responsive URLs
	const breakpoints = [48, 64, 96, 128, 256, 384, 640, 1000, 1200, 1600];

	const cloudinaryLink = (public_id, width, height) => 
		cloudinary.url(public_id, { height: height, width: width, crop: "fill" })

	const images = fetchedImages.map((img) => ({
		src: cloudinary.url(img.public_id),
		width: img.width,
		height: img.height,
		filename: img.filename,
		title: (info.captions && info.captions[img.filename]) ?? "",
		srcSet: breakpoints.map((breakpoint) => {
			const height = Math.round((img.height / img.width) * breakpoint);
			const dict = {
				src: cloudinaryLink(img.public_id, breakpoint, height),
				width: breakpoint,
				height,
			}
			return dict
		}),
	}));
	// console.log("Processed images:", JSON.stringify(images, undefined, 4));

	return {
		props: {
			slug: params.slug,
			info: info,
			images: images
		}
	}
}

import { v2 as cloudinary } from 'cloudinary'



export default function Album({name}) {
	return(
		<h1>{name}</h1>)
}

export async function getStaticPaths(){
	// console.log(cloudinary)
	let result=cloudinary.config({
		cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
		api_key: process.env.CLOUDINARY_KEY,
		api_secret: process.env.CLOUDINARY_SECRET,
		secure: true
	})
	console.log("config result", result)
	let resource_result = cloudinary.api.resources().then( result => console.log("result:", result))
	
	const albums = ["valencia", "toronto"]

	let paths= albums.map((val) => ({
		params: {
			name: val
		}
	}))
	
	return {
		paths:paths,
		fallback: false
	}
}

export async function getStaticProps({ params }) {
	return {
		props: {
			name: params.name
		}
	}
}

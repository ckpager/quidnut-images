# Simple Cloudinary Image Galleries

This is a very simple Next.js site for hosting image galleries backed by a free Cloudinary account and hosted for free on Netlify. The pages are statically generated ([SSG](https://nextjs.org/docs/pages/building-your-application/rendering/static-site-generation)) at build time to take advantage of the fast Netlify CDN. Main features include:

1. Lays out photo grids using [React Photo Album](https://react-photo-album.com/) for attractive, justified rows.

1. Pretty and platform-independent slideshows using [Yet Another React Lightbox](https://yet-another-react-lightbox.com/).

1. Uses [`<img srcset>`](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images) and on-the-fly Cloudinary image transformations to guarantee speedy image loading on all platforms.

1. Get links to individual photos by just copying the URL.

1. Pulls caption data from the image files and includes it in the slideshow.

1. UI for new album uploads and automatic Netlify re-builds via a build hook.

1. Simple and secure access control for admin functions.

The free tier on Cloudinary allows many gigabytes of image storage and bandwidth, so you will be able to store and serve thousands of photos for free at around 500k/image.

## Cloudinary setup

1. Before you do anything, create a [Cloudinary](https://cloudinary.com) account. That will give you a cloud name, an access key, and an API secret.

1. Now go into the account Settings > Upload and Set Auto-backup to "Disabled". This will lower your Cloudinary storage use by 50% and avoid odd issues if you need to delete any photos.

1. Now click the `ml_default` upload preset.
    1. On the first tab, "Storage and Access":
        - Set "Signing mode" to "Unsigned"
        - Set "Use filename or externally defined Public ID" to `True`
        - Set "Unique filename" to `False`
    1. On the second tab, "Media analysis and AI":
        - Set "Image metadata" to "On"


## Download and setup

1. Download the source from GitHub and fetch the npm modules:

    ```sh
    git clone https://github.com/ckpager/quidnut-images.git
    cd quidnut-images
    npm install
    ```
1. Copy `.env.template` into `.env.local` and populate it with your Cloudinary secrets. Also, create a 10–20 character auth token. However, leave `BUILD_HOOK` *unset* in `.env.local`.

1. Run the server
    ```
    npm run dev
    ```


Then you can open [http://localhost:3011](http://localhost:3011) to see it working. By default, there are no albums available. To upload a new album, visit http://localhost:3011/admin?token=AUTH_TOKEN, inserting the auth token you created above.


## Netlify setup
1. [Create a new Netlify site](https://docs.netlify.com/welcome/add-new-site/) by linking it to the project's GitHub repo.

1. Create a [build hook](https://docs.netlify.com/configure-builds/build-hooks/) for the site.

1. Set the site's [environment variables](https://docs.netlify.com/environment-variables/get-started/) based on `.env.local`. Also create a `BUILD_HOOK` variable. The value is the full URL you generated in the previous step.

1. Assuming you want to host this as a subdomain to a domain you already own, you can learn how in the [Netlify docs](https://docs.netlify.com/domains-https/custom-domains/configure-external-dns/).

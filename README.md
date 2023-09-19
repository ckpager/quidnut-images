# Simple Cloudinary Image Site

## Cloudinary setup

1. Before you do anything, create a [Cloudinary](https://cloudinary.com) account. That will give you a cloud name, an access key, and an API secret.

1. Now go into the account Settings > Upload and Set Auto-backup to "Disabled"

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


Then you can open [http://localhost:3011](http://localhost:3011) to see it working.


## Netlify setup
1. [Create a new Netlify site](https://docs.netlify.com/welcome/add-new-site/) by linking it to the project's GitHub repo.

1. Create a [build hook](https://docs.netlify.com/configure-builds/build-hooks/) for the site.

1. Set the site's [environment variables](https://docs.netlify.com/environment-variables/get-started/) based on `.env.local`. Also create a `BUILD_HOOK` variable. The value is the full URL you generated in the previous step.

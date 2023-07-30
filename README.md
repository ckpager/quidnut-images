# Quidnut Images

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
1. Copy `.env.template` into `.env.local` and populate it with your Cloudinary secrets

1. Run the server
    ```
    npm run dev
    ```


Then you can open [http://localhost:3011](http://localhost:3011) to see it working.

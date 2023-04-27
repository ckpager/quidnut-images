# Quidnut Images

## How to use

Download the source from GitHub and fetch the npm modules:

```sh
git clone https://github.com/nk9/quidnut-images.git
cd quidnut-images
npm install
npm run dev
```

To use the thumbnail script I have written, you will need to install [ImageMagick](https://imagemagick.org/script/download.php) and [`just`](https://just.systems/man/en/chapter_4.html). Then you can run the script from within the repository:

```
just
```

If you have another way to make thumbnails, that's cool too.

## To do

1. Write the script which creates the JSON file from galleries
2. Load the JSON file
3. Create Next pages based on the JSON file, each of which has a gallery
4. Upload images to S3
5. Load the images from S3 instead of the git repo

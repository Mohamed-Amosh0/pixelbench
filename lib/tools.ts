export type ToolSlug =
  | 'compress-image'
  | 'image-to-pdf'
  | 'resize-image'
  | 'convert-image'
  | 'crop-image'
  | 'remove-exif';

export type IconName = 'minimize' | 'file' | 'scaling' | 'refresh' | 'crop' | 'shield';

export interface Faq {
  q: string;
  a: string;
}

export interface ToolContent {
  slug: ToolSlug;
  name: string; // short name used in nav, breadcrumbs, cards
  h1: string;
  title: string; // <title> 50–60 chars
  description: string; // meta description 145–155 chars
  cardText: string; // one-liner for directory cards
  icon: IconName;
  intro: string;
  steps: { title: string; text: string }[];
  features: { title: string; text: string }[];
  guide: { heading: string; paragraphs: string[] }[];
  faqs: Faq[];
  related: ToolSlug[];
  keywords: string[];
}

export const TOOLS: Record<ToolSlug, ToolContent> = {
  'compress-image': {
    slug: 'compress-image',
    name: 'Compress Image',
    h1: 'Compress Images Online — Reduce JPG, PNG & WebP File Size',
    title: 'Compress Images Online Free — JPG, PNG & WebP | PixelBench',
    description:
      'Compress JPG, PNG and WebP images in bulk right in your browser. Shrink file size up to 80% with no visible quality loss. Free, no sign-up, no uploads.',
    cardText: 'Shrink JPG, PNG and WebP files in bulk without visible quality loss.',
    icon: 'minimize',
    intro:
      'Large photos slow down websites, bounce off email size limits and eat up storage. PixelBench re-encodes your images with a tuned quality setting so they get dramatically smaller while still looking the same to the human eye. Drop in one file or a hundred — everything is processed on your own device, and nothing is ever uploaded.',
    steps: [
      { title: 'Add your images', text: 'Drag JPG, PNG or WebP files into the box, tap to choose them, or try the sample photo.' },
      { title: 'Pick a quality level', text: 'The default of 75% is the sweet spot for most photos. Lower it for smaller files.' },
      { title: 'Optionally cap dimensions', text: 'Set a maximum width or height to downscale oversized camera photos at the same time.' },
      { title: 'Download', text: 'Save files one by one or grab every result in a single ZIP archive.' },
    ],
    features: [
      { title: 'Bulk compression', text: 'Process many images in one go with a live progress indicator and per-file savings.' },
      { title: 'Private by design', text: 'Compression runs on your CPU using the HTML5 Canvas API. Files never touch a server.' },
      { title: 'Smart output', text: 'If a file is already optimised and would get bigger, PixelBench keeps the original.' },
      { title: 'Metadata stripped', text: 'Re-encoding removes EXIF data such as GPS location, which also saves a few kilobytes.' },
    ],
    guide: [
      {
        heading: 'How image compression works',
        paragraphs: [
          'JPG and WebP are lossy formats: they discard fine detail the eye is unlikely to notice, such as subtle colour shifts inside a patch of sky. Lowering the quality value tells the encoder to discard more of that detail. Between roughly 65% and 85% the difference is usually invisible on screen, while the file can shrink to a fifth of its original size.',
          'PNG is a lossless format, so PixelBench reduces PNG size by quantising the colour palette — mapping millions of possible colours to a smaller, carefully chosen set. This works especially well for screenshots, logos, diagrams and illustrations.',
        ],
      },
      {
        heading: 'Which quality setting should I use?',
        paragraphs: [
          'For photos on a website or blog, 70–80% is a reliable choice. For email attachments or messaging apps where size matters more than perfection, 55–65% works well. For printing or archiving, keep the original file instead — compression is meant for sharing and the web.',
          'If you also need smaller dimensions, combine compression with a maximum width. A 6000-pixel camera photo shown in a 1200-pixel blog column wastes most of its pixels; downscaling it first gives the biggest saving of all.',
        ],
      },
    ],
    faqs: [
      { q: 'Is this image compressor really free?', a: 'Yes. PixelBench is completely free to use with no sign-up, no watermarks and no daily limits. Because all processing happens in your browser, it costs us nothing extra when you compress more files.' },
      { q: 'Are my images uploaded to a server?', a: 'No. Your images are read and compressed locally by your browser using JavaScript and the HTML5 Canvas API. They are never sent over the network, so they stay entirely on your device.' },
      { q: 'How much smaller will my images get?', a: 'Typical camera photos shrink by 60–85% at the default 75% quality setting. Images that were already heavily compressed may only shrink slightly; in that case PixelBench keeps the original file.' },
      { q: 'Will compression reduce the image quality?', a: 'At quality settings between 70% and 85% the difference is almost always invisible at normal viewing sizes. You can compare the original and compressed file sizes before downloading and adjust the slider if needed.' },
      { q: 'Can I compress PNG images with transparency?', a: 'Yes. PNG files keep their transparency when the output format is set to keep the original format. Converting a transparent PNG to JPG will fill transparent areas with white.' },
      { q: 'Is there a file size or quantity limit?', a: 'There is no fixed limit. The practical limit is your device memory; modern phones and computers handle dozens of large photos at once without trouble.' },
    ],
    related: ['resize-image', 'convert-image', 'image-to-pdf', 'remove-exif'],
    keywords: ['compress image', 'reduce image size', 'jpg compressor', 'png compressor', 'webp compressor'],
  },

  'image-to-pdf': {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    h1: 'Image to PDF Converter — Combine JPG & PNG Into One PDF',
    title: 'Image to PDF Converter — Free JPG & PNG to PDF | PixelBench',
    description:
      'Convert JPG, PNG and WebP images to a single PDF in your browser. Choose page size, orientation and margins, reorder pages. Free, private, no uploads.',
    cardText: 'Combine photos and scans into one PDF with page size and margin control.',
    icon: 'file',
    intro:
      'Turn receipts, scanned pages, screenshots or photos into a single tidy PDF document. Arrange the pages in the order you want, choose A4, Letter or a page that fits each image exactly, and set orientation and margins. The PDF is assembled in your browser, so even sensitive documents never leave your device.',
    steps: [
      { title: 'Add images', text: 'Select or drop JPG, PNG or WebP files. Each image becomes one page.' },
      { title: 'Arrange pages', text: 'Use the arrow buttons to move pages up or down, or remove any you do not need.' },
      { title: 'Set page options', text: 'Choose page size, portrait, landscape or automatic orientation, and margin width.' },
      { title: 'Create the PDF', text: 'Press Create PDF and the finished document downloads instantly.' },
    ],
    features: [
      { title: 'Standard page sizes', text: 'A4, US Letter, Legal, A3, A5, or "fit to image" for pages that match each photo.' },
      { title: 'Auto orientation', text: 'Landscape photos get landscape pages and portrait photos get portrait pages automatically.' },
      { title: 'Margin control', text: 'No margin for edge-to-edge photos, or small to large margins for a printed look.' },
      { title: 'Compact files', text: 'Images are embedded as optimised JPEG so the PDF stays small enough to email.' },
    ],
    guide: [
      {
        heading: 'When to convert images to PDF',
        paragraphs: [
          'PDF is the most widely accepted document format for forms, applications and records. Many online portals for visas, insurance claims, job applications and expense reports only accept a single PDF, even when you have photographed each page with your phone.',
          'Combining images into one PDF also keeps pages in a fixed order, prints consistently on any printer and opens on every device without special software.',
        ],
      },
      {
        heading: 'Choosing page size and margins',
        paragraphs: [
          'Use A4 in most of the world and US Letter in North America when the document may be printed. "Fit to image" creates pages that match each image exactly, which is ideal for photo albums or portfolios viewed on screen.',
          'Margins of 10–15 mm mimic a scanned document and keep content clear of printer edges. Choose no margin when you want photos to fill the page completely.',
        ],
      },
    ],
    faqs: [
      { q: 'How do I convert multiple images into one PDF?', a: 'Add all your images at once, arrange them in the order you want using the arrow buttons, choose your page options and press Create PDF. Every image becomes its own page in a single PDF file.' },
      { q: 'Is it safe to convert private documents here?', a: 'Yes. The PDF is generated locally in your browser with the jsPDF library. Your images and the resulting PDF are never uploaded anywhere, which makes it suitable for IDs, contracts and receipts.' },
      { q: 'Which image formats are supported?', a: 'JPG, JPEG, PNG and WebP are supported in every modern browser. GIF and BMP files also work; animated GIFs use their first frame.' },
      { q: 'Will my images be stretched or cropped?', a: 'No. Each image is scaled proportionally to fit inside the printable area of the page and centred, so nothing is distorted or cut off.' },
      { q: 'Why is my PDF file so large?', a: 'PDF size depends on the resolution of your images. Lower the image quality option, or run your photos through the PixelBench resizer or compressor first for a much smaller PDF.' },
    ],
    related: ['compress-image', 'resize-image', 'crop-image', 'convert-image'],
    keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'photos to pdf', 'combine images pdf'],
  },

  'resize-image': {
    slug: 'resize-image',
    name: 'Resize Image',
    h1: 'Resize Images Online — By Pixels, Percentage or Social Preset',
    title: 'Resize Image Online — Pixels & Social Presets | PixelBench',
    description:
      'Resize images to exact pixel dimensions, by percentage, or with presets for Instagram, YouTube, X and LinkedIn. Batch resizing in your browser, free.',
    cardText: 'Change dimensions by pixels, percentage or ready-made social media sizes.',
    icon: 'scaling',
    intro:
      'Get your photos to exactly the size you need. Type precise pixel dimensions, scale by a percentage, or pick a preset for Instagram, Facebook, X, YouTube, LinkedIn or Pinterest. PixelBench uses high-quality multi-step resampling so downsized images stay sharp, and it all happens locally in your browser.',
    steps: [
      { title: 'Add images', text: 'Drop one or several images. Batch resizing applies the same settings to all of them.' },
      { title: 'Choose a mode', text: 'Pick exact pixels, a percentage, or a social media preset.' },
      { title: 'Fine-tune', text: 'Lock the aspect ratio, choose crop-to-fill or fit-with-padding for presets, and set the format.' },
      { title: 'Download', text: 'Save each resized image or download them all as a ZIP.' },
    ],
    features: [
      { title: 'Exact pixels', text: 'Set width and height precisely, with an aspect ratio lock to avoid distortion.' },
      { title: 'Percentage scaling', text: 'Shrink or enlarge every image by the same percentage in one click.' },
      { title: 'Social presets', text: 'Correct sizes for Instagram posts and stories, YouTube thumbnails, X headers and more.' },
      { title: 'Sharp results', text: 'Step-down resampling with high-quality smoothing avoids the jagged look of one-step scaling.' },
    ],
    guide: [
      {
        heading: 'Resizing versus compressing',
        paragraphs: [
          'Resizing changes the number of pixels in an image — its width and height. Compressing changes how efficiently those pixels are stored. Resizing a 4000 × 3000 photo to 1600 × 1200 removes over 80% of its pixels, which usually reduces the file size more than any compression setting can.',
          'For the smallest possible files, resize first to the size you actually need, then compress the result.',
        ],
      },
      {
        heading: 'Common image sizes for social media',
        paragraphs: [
          'Instagram square posts are 1080 × 1080 pixels, portrait posts 1080 × 1350 and stories or reels 1080 × 1920. YouTube thumbnails are 1280 × 720, an X (Twitter) header is 1500 × 500, and a LinkedIn personal banner is 1584 × 396.',
          'When the preset has a different shape from your photo, choose "Crop to fill" to cover the whole frame, or "Fit with padding" to keep the entire photo visible with a coloured border.',
        ],
      },
    ],
    faqs: [
      { q: 'How do I resize an image without losing quality?', a: 'Reducing size always removes pixels, but PixelBench uses multi-step high-quality resampling so edges stay crisp. Exporting as PNG or using a high JPG quality keeps the result as close to the original as possible.' },
      { q: 'Can I resize multiple images at once?', a: 'Yes. Add as many images as you like and the same width, height, percentage or preset is applied to all of them. Download them individually or as a single ZIP file.' },
      { q: 'What does the aspect ratio lock do?', a: 'When the lock is on, changing the width automatically updates the height (and vice versa) so the image keeps its original proportions and does not look stretched.' },
      { q: 'Can I make an image larger?', a: 'Yes, you can enlarge images by entering bigger dimensions or a percentage above 100%. Keep in mind that enlarging cannot add real detail, so heavily upscaled images may look soft.' },
      { q: 'Are my photos uploaded when I resize them?', a: 'No. Resizing is done on your device with the HTML5 Canvas API. Your photos are never uploaded, stored or seen by anyone else.' },
    ],
    related: ['crop-image', 'compress-image', 'convert-image', 'image-to-pdf'],
    keywords: ['resize image', 'image resizer', 'resize photo', 'instagram size', 'change image dimensions'],
  },

  'convert-image': {
    slug: 'convert-image',
    name: 'Convert Image',
    h1: 'Image Converter — WebP to JPG, PNG to JPG, JPG to WebP',
    title: 'Convert Images Free — WebP to JPG, PNG to JPG | PixelBench',
    description:
      'Convert images between JPG, PNG and WebP in bulk. Turn WebP into JPG, PNG into JPG or JPG into WebP with quality control. Free and private, no uploads.',
    cardText: 'Switch between JPG, PNG and WebP in bulk with quality control.',
    icon: 'refresh',
    intro:
      'Downloaded a WebP that will not open in your editor? Need a PNG as a lighter JPG, or want modern WebP files for a faster website? Pick a target format and PixelBench converts your images in bulk, right inside your browser. You control quality and the background colour used for transparent areas.',
    steps: [
      { title: 'Add images', text: 'Drop JPG, PNG, WebP, GIF, BMP or AVIF files, or try the sample photo.' },
      { title: 'Choose the output format', text: 'Select JPG, PNG or WebP as the target format.' },
      { title: 'Adjust options', text: 'Set quality for JPG and WebP, and a background colour for transparency when converting to JPG.' },
      { title: 'Convert and download', text: 'Download each converted file or everything at once as a ZIP.' },
    ],
    features: [
      { title: 'WebP to JPG', text: 'Make WebP images compatible with older software, printers and upload forms.' },
      { title: 'PNG to JPG', text: 'Turn heavy PNG photos into compact JPGs with a background colour of your choice.' },
      { title: 'JPG to WebP', text: 'Create WebP files that are typically 25–35% smaller than JPG at similar quality.' },
      { title: 'Batch conversion', text: 'Convert a whole folder of images in one go and download them as a ZIP.' },
    ],
    guide: [
      {
        heading: 'JPG, PNG or WebP — which format should I use?',
        paragraphs: [
          'JPG is the universal choice for photographs: small, supported everywhere, but without transparency. PNG is lossless and supports transparency, making it ideal for logos, screenshots and graphics with sharp edges, at the cost of larger files.',
          'WebP combines the strengths of both: lossy or lossless compression, transparency support and files that are usually noticeably smaller than JPG or PNG. Every modern browser supports WebP, which makes it the best format for websites.',
        ],
      },
      {
        heading: 'What happens to transparency?',
        paragraphs: [
          'JPG cannot store transparent pixels. When you convert a transparent PNG or WebP to JPG, PixelBench fills transparent areas with the background colour you choose — white by default. Converting to PNG or WebP preserves transparency automatically.',
        ],
      },
    ],
    faqs: [
      { q: 'How do I convert WebP to JPG?', a: 'Add your WebP files, choose JPG as the output format and press Convert. Each file is converted in your browser and can be downloaded individually or as a ZIP archive.' },
      { q: 'Does converting PNG to JPG lose quality?', a: 'JPG is a lossy format, so there is a small loss, but at 90% quality it is not visible for photos. For logos or screenshots with sharp text, PNG or WebP usually looks better.' },
      { q: 'Is WebP better than JPG?', a: 'For the web, usually yes. WebP files are typically 25–35% smaller than JPG at the same visual quality and also support transparency. JPG remains the safest choice for maximum compatibility.' },
      { q: 'Can I convert HEIC photos from my iPhone?', a: 'Conversion depends on what your browser can decode. Safari on Apple devices can open HEIC files, so they can be converted there; most other browsers cannot read HEIC yet.' },
      { q: 'Are my files uploaded during conversion?', a: 'No. All conversion happens locally in your browser using the Canvas API. Your images are never uploaded or stored on any server.' },
    ],
    related: ['compress-image', 'resize-image', 'image-to-pdf', 'remove-exif'],
    keywords: ['webp to jpg', 'png to jpg', 'jpg to webp', 'image converter', 'convert image format'],
  },

  'crop-image': {
    slug: 'crop-image',
    name: 'Crop Image',
    h1: 'Crop Images Online — Freeform & Fixed Aspect Ratio Cropper',
    title: 'Crop Image Online Free — Aspect Ratio Cropper | PixelBench',
    description:
      'Crop photos online with freeform selection or fixed ratios like 1:1, 4:5, 16:9 and 9:16. Precise pixel inputs, works on mobile, all done in your browser.',
    cardText: 'Trim photos freely or to exact ratios like 1:1, 4:5 and 16:9.',
    icon: 'crop',
    intro:
      'Remove distractions, straighten your composition or fit a photo to an exact shape. Drag the crop frame with your mouse or finger, pick a fixed aspect ratio, or type pixel-perfect coordinates. The crop is applied at full resolution on your device, so you never lose detail and your photo never leaves your computer or phone.',
    steps: [
      { title: 'Add a photo', text: 'Choose an image or load the sample photo to try it out.' },
      { title: 'Pick a ratio', text: 'Select Free, 1:1, 4:5, 4:3, 3:2, 16:9 or 9:16 depending on where the image will be used.' },
      { title: 'Adjust the frame', text: 'Drag the frame or its handles, or type exact X, Y, width and height values in pixels.' },
      { title: 'Crop and download', text: 'Choose the output format and download your cropped image at full resolution.' },
    ],
    features: [
      { title: 'Touch-friendly', text: 'Large drag handles that work with a mouse, trackpad, pen or finger.' },
      { title: 'Fixed ratios', text: 'Common ratios for social posts, prints, video thumbnails and phone wallpapers.' },
      { title: 'Pixel precision', text: 'Numeric inputs for exact crop coordinates in the original resolution.' },
      { title: 'Full resolution', text: 'The crop is cut from the original pixels — no downscaling, no watermark.' },
    ],
    guide: [
      {
        heading: 'Choosing the right aspect ratio',
        paragraphs: [
          '1:1 is the classic square for profile pictures and grid posts. 4:5 is the tallest portrait ratio Instagram shows in the feed. 16:9 matches widescreen video, YouTube thumbnails and presentation slides, while 9:16 is for stories, reels and phone wallpapers. 3:2 and 4:3 match most camera sensors and standard photo prints.',
        ],
      },
      {
        heading: 'Tips for a better crop',
        paragraphs: [
          'Use the rule of thirds: place the subject roughly a third of the way in from an edge rather than dead centre. Leave a little space in the direction a person is looking or moving. Cropping tightly can also remove clutter at the edges and make the subject stand out.',
        ],
      },
    ],
    faqs: [
      { q: 'How do I crop an image to a specific size?', a: 'Choose a fixed ratio or Free, then type the width and height you need in the pixel fields. The crop frame updates instantly and the downloaded image will have exactly those dimensions.' },
      { q: 'Does cropping reduce image quality?', a: 'No. Cropping only removes the area outside the frame; the remaining pixels are kept at their original resolution. Choose PNG output for a completely lossless result.' },
      { q: 'Can I crop images on my phone?', a: 'Yes. The cropper is designed for touch screens with large handles, and it works in Safari, Chrome and other modern mobile browsers.' },
      { q: 'What aspect ratio should I use for Instagram?', a: 'Use 1:1 for square posts, 4:5 for portrait posts that take up the most feed space, and 9:16 for stories and reels.' },
      { q: 'Is my photo uploaded when cropping?', a: 'No. The image is cropped locally in your browser with the Canvas API and is never sent to a server.' },
    ],
    related: ['resize-image', 'compress-image', 'convert-image', 'remove-exif'],
    keywords: ['crop image', 'crop photo online', 'aspect ratio crop', 'square crop', 'image cropper'],
  },

  'remove-exif': {
    slug: 'remove-exif',
    name: 'Remove EXIF',
    h1: 'Remove EXIF Data — Strip GPS Location & Metadata From Photos',
    title: 'Remove EXIF Data From Photos — Free & Private | PixelBench',
    description:
      'See and remove hidden EXIF metadata such as GPS location, camera model and date from JPG, PNG and WebP photos. Lossless, in-browser, nothing uploaded.',
    cardText: 'See and strip GPS location, camera and date metadata before sharing.',
    icon: 'shield',
    intro:
      'Every photo from a phone or camera can carry hidden metadata: the exact GPS coordinates where it was taken, the date and time, the device model and even its serial number. PixelBench shows you what is inside each file and removes it before you share. JPG files are cleaned losslessly, so image quality is untouched.',
    steps: [
      { title: 'Add photos', text: 'Drop the JPG, PNG or WebP photos you want to clean.' },
      { title: 'Review metadata', text: 'See which fields were found, including camera, date, software and GPS location.' },
      { title: 'Strip metadata', text: 'PixelBench removes EXIF, XMP, IPTC and text chunks while keeping the image data intact.' },
      { title: 'Download clean files', text: 'Save each cleaned photo or download them all as a ZIP.' },
    ],
    features: [
      { title: 'GPS detection', text: 'Clearly flags photos that contain location coordinates before you share them.' },
      { title: 'Lossless for JPG', text: 'Metadata segments are cut out of the file directly — no re-compression.' },
      { title: 'PNG & WebP support', text: 'Removes text, EXIF and XMP chunks from PNG and WebP files as well.' },
      { title: 'Never uploaded', text: 'A privacy tool should be private. Everything happens on your device.' },
    ],
    guide: [
      {
        heading: 'What is EXIF data?',
        paragraphs: [
          'EXIF (Exchangeable Image File Format) is a standard for storing information inside image files. Cameras and phones use it to record settings like shutter speed and ISO, the device make and model, the date and time, the orientation, and — if location services are on — precise GPS coordinates.',
          'This information is useful for organising your own library, but when you post a photo on a forum, send it to a stranger or attach it to a marketplace listing, it can reveal where you live or work.',
        ],
      },
      {
        heading: 'Do social networks remove metadata?',
        paragraphs: [
          'Some large platforms strip metadata on upload, but many websites, forums, email clients, cloud drives and messaging apps keep the original file untouched. Removing metadata yourself is the only way to be sure.',
        ],
      },
    ],
    faqs: [
      { q: 'What metadata does this tool remove?', a: 'It removes EXIF data (including GPS location, camera make and model, serial numbers, dates and software), XMP, IPTC and comment segments from JPG files, plus text, EXIF and timestamp chunks from PNG and XMP and EXIF chunks from WebP files.' },
      { q: 'Does removing EXIF reduce image quality?', a: 'No. For JPG, PNG and WebP files the metadata is cut out of the file directly, without re-encoding the image. The only exception is a rotated JPG, which is re-encoded at high quality so it still displays upright.' },
      { q: 'How can I tell if my photo contains GPS location?', a: 'Add the photo and PixelBench lists the metadata it found. Photos containing GPS coordinates are clearly marked with a location warning and the coordinates themselves.' },
      { q: 'Are my photos uploaded to check the metadata?', a: 'No. Reading and removing metadata both happen locally in your browser. Your photos are never sent to any server.' },
      { q: 'Does the colour profile get removed too?', a: 'No. PixelBench keeps embedded ICC colour profiles so colours look exactly the same after cleaning. Only identifying metadata is removed.' },
    ],
    related: ['compress-image', 'convert-image', 'crop-image', 'resize-image'],
    keywords: ['remove exif', 'exif remover', 'remove gps from photo', 'strip metadata', 'photo privacy'],
  },
};

export const TOOL_ORDER: ToolSlug[] = [
  'compress-image',
  'resize-image',
  'convert-image',
  'crop-image',
  'image-to-pdf',
  'remove-exif',
];

export const TOOL_LIST = TOOL_ORDER.map((s) => TOOLS[s]);

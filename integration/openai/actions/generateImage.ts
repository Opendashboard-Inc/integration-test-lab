import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    prompt: string;
    size: string;
    useCustomSize: boolean;
    customSize?: string;
    model: 'dall-e-2' | 'dall-e-3' | 'gpt-image-1';
    style?: 'none' | 'photorealistic' | 'oil painting' | 'cyberpunk' | 'watercolor' | '3d render';
    quality?: 'auto' | 'low' | 'medium' | 'high';
    background?: 'opaque' | 'transparent';
    format?: 'png' | 'jpeg' | 'webp';
    outputCompression?: number;
}

interface Output {
    imageUrl: string;
}

const styleMap: Record<string, string> = {
    photorealistic: 'in photorealistic style',
    'oil painting': 'as an oil painting',
    cyberpunk: 'in cyberpunk style',
    watercolor: 'as a watercolor painting',
    '3d render': 'as a 3D render',
    marketing: 'in the style of a bold, clean, modern marketing graphic with large typography and product-focused composition',
};

export const generateImage: Action<Input, Output> = {
    identifier: 'generateImage',
    displayName: 'Generate Image',
    description: 'Generate an image from a text prompt using GPT-Image-1, DALL·E 2, or DALL·E 3',
    intent: 'create',
    props: {
        prompt: Property.LongText({
            displayName: 'Prompt',
            required: true,
        }),
        model: Property.StaticDropdown({
            displayName: 'Model',
            required: true,
            defaultValue: 'gpt-image-1',
            options: [
                {label: 'GPT-Image-1 (Best Quality)', value: 'gpt-image-1'},
                {label: 'DALL·E 3', value: 'dall-e-3'},
                {label: 'DALL·E 2', value: 'dall-e-2'},
            ],
        }),
        style: Property.StaticDropdown({
            displayName: 'Style Preset',
            required: false,
            defaultValue: 'none',
            options: [
                {label: 'None', value: 'none'},
                {label: 'Photorealistic', value: 'photorealistic'},
                {label: 'Oil Painting', value: 'oil painting'},
                {label: 'Cyberpunk', value: 'cyberpunk'},
                {label: 'Watercolor', value: 'watercolor'},
                {label: '3D Render', value: '3d render'},
                {label: 'Marketing Graphic', value: 'marketing'},
            ],
        }),
        useCustomSize: Property.Switch({
            displayName: 'Use Custom Size',
            defaultValue: false,
        }),
        size: Property.StaticDropdown({
            displayName: 'Size',
            required: true,
            defaultValue: '1024x1024',
            visibleIf: {key: 'useCustomSize', equals: false},
            options: [
                {label: '1024x1024 (Square)', value: '1024x1024'},
                {label: '1024x1536 (Portrait)', value: '1024x1536'},
                {label: '1536x1024 (Landscape)', value: '1536x1024'},
            ],
        }),
        customSize: Property.ShortText({
            displayName: 'Custom Size',
            required: true,
            visibleIf: {key: 'useCustomSize', equals: true},
            description: 'Format: widthxheight (e.g. 768x1024)',
        }),
        quality: Property.StaticDropdown({
            displayName: 'Quality',
            defaultValue: 'auto',
            required: false,
            options: [
                {label: 'Auto', value: 'auto'},
                {label: 'Low', value: 'low'},
                {label: 'Medium', value: 'medium'},
                {label: 'High', value: 'high'},
            ],
        }),
        background: Property.StaticDropdown({
            displayName: 'Background',
            defaultValue: 'opaque',
            required: false,
            options: [
                {label: 'Opaque', value: 'opaque'},
                {label: 'Transparent', value: 'transparent'},
            ],
        }),
        format: Property.StaticDropdown({
            displayName: 'Output Format',
            defaultValue: 'png',
            required: false,
            options: [
                {label: 'PNG (default)', value: 'png'},
                {label: 'JPEG', value: 'jpeg'},
                {label: 'WebP', value: 'webp'},
            ],
        }),
        outputCompression: Property.Number({
            displayName: 'Output Compression (%)',
            required: false,
            description: 'Only applies to JPEG or WebP (0–100)',
        }),
    },
    run: async ({propsValue, auth, files}) => {
        const {
            prompt,
            style,
            model,
            useCustomSize,
            size,
            customSize,
            quality,
            background,
            format,
            outputCompression,
        } = propsValue;

        const rawSize = useCustomSize ? customSize : size;
        if (!rawSize) throw new Error('Image size is required.');
        const normalizedSize = rawSize.replace(/×/g, 'x').replace(/\s+/g, '').toLowerCase();
        if (!/^\d{2,5}x\d{2,5}$/.test(normalizedSize)) {
            throw new Error('Invalid size format. Use widthxheight (e.g., 1024x1024)');
        }

        let styledPrompt = prompt.trim();
        if (style && style !== 'none') {
            styledPrompt += `, ${styleMap[style]}`;
        }

        const body: Record<string, any> = {
            model,
            prompt: styledPrompt,
            size: normalizedSize,
            n: 1,
        };

        if (model === 'gpt-image-1') {
            if (quality && quality !== 'auto') body.quality = quality;
            if (background === 'transparent') body.background = 'transparent';
            if (format && format !== 'png') body.response_format = format;
            if (outputCompression && (format === 'jpeg' || format === 'webp')) {
                body.output_compression = outputCompression;
            }
        } else {
            body.response_format = 'url'
        }

        const res = await integrationFetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await res.json();

        const imageBase64 = data.data?.[0]?.b64_json;
        const imageUrl = data.data?.[0]?.url;

        if (imageUrl) {
            return {
                imageUrl,
            }
        }
        if (!imageBase64) {
            throw new Error('Failed to generate image. Please try again.');
        }
        const buffer = Buffer.from(imageBase64, 'base64');

        const file = await files.write({fileName: 'generated-image.png', data: buffer})
        return {
            imageUrl: file.url,
        };
    },
};

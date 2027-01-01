import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import {
    b2Client,
    B2_BUCKET_NAME
} from "../../config/b2.js";

export const generatePlaybackUrl = async (
    key: string
) => {

    const command = new GetObjectCommand({
        Bucket: B2_BUCKET_NAME,
        Key: key,
    });

    const signedUrl = await getSignedUrl(
        b2Client,
        command,
        {
            expiresIn: 900,
        }
    );

    return signedUrl;
};
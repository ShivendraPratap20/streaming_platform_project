import { S3Client } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import path from "path";


dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

for (const name of ["B2_ENDPOINT_URL", "B2_BUCKET_REGION", "B2_KEY_ID", "B2_APP_KEY", "B2_BUCKET_NAME"]) {
    if (!process.env[name]) throw new Error(`Missing env variable: ${name}`);
}

const b2Client = new S3Client({
    endpoint: process.env.B2_ENDPOINT_URL,
    region: process.env.B2_BUCKET_REGION,
    credentials: {
        accessKeyId: process.env.B2_KEY_ID!,
        secretAccessKey: process.env.B2_APP_KEY!,
    },
});

const B2_BUCKET_NAME = process.env.B2_BUCKET_NAME!;

export { b2Client, B2_BUCKET_NAME };
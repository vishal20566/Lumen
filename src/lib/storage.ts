
import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
} from "@aws-sdk/client-s3";

function required(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

let client: S3Client | undefined;

function getClient() {
    if (!client) {
        client = new S3Client({
            region: "auto",
            endpoint: required("R2_ENDPOINT"),
            credentials: {
                accessKeyId: required("R2_ACCESS_KEY_ID"),
                secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
            },
        });
    }
    return client;
}

function getBucket() {
    return required("R2_BUCKET_NAME");
}

export async function uploadObject(
    key: string,
    body: Buffer,
    contentType: string
) {
    await getClient().send(
        new PutObjectCommand({
            Bucket: getBucket(),
            Key: key,
            Body: body,
            ContentType: contentType,
        })
    );
}

export async function downloadObject(key: string) {
    return getClient().send(
        new GetObjectCommand({
            Bucket: getBucket(),
            Key: key,
        })
    );
}

export async function deleteObject(key: string) {
    await getClient().send(
        new DeleteObjectCommand({
            Bucket: getBucket(),
            Key: key,
        })
    );
}

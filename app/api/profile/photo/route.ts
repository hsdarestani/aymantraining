import {NextResponse} from "next/server";
import sharp from "sharp";
import {prisma} from "../../../../lib/db";
import {errorJson,isSameOrigin,requireApiUser} from "../../../../lib/http";
import {encryptPrivateBytes,decryptPrivateBytes} from "../../../../lib/storage";
const headers={"cache-control":"private, no-store","x-content-type-options":"nosniff"};
export async function GET(request:Request){
 const user=await requireApiUser();if(!user)return errorJson("Nicht angemeldet.",401);
 const photo=await prisma.profilePhoto.findUnique({where:{userId:user.id}});
 const params=new URL(request.url).searchParams;
 if(params.get("image")==="1"){
  if(!photo)return new NextResponse(null,{status:404,headers});
  return new NextResponse(new Uint8Array(decryptPrivateBytes(photo.encryptedBytes)),{headers:{...headers,"content-type":"image/jpeg"}});
 }
 return NextResponse.json({ok:true,photo:photo?{updatedAt:photo.updatedAt,...params.get("data")==="1"?{imageBase64:decryptPrivateBytes(photo.encryptedBytes).toString("base64")}:{}}:null},{headers});
}
export async function PUT(request:Request){
 if(!isSameOrigin(request))return errorJson("Ungültige Anfrage.",403);
 const user=await requireApiUser();if(!user)return errorJson("Nicht angemeldet.",401);
 if(Number(request.headers.get("content-length"))>6*1024*1024)return errorJson("Profilbild ist zu groß.",413);
 const data=await request.formData().catch(()=>null),file=data?.get("file");
 if(!(file instanceof File)||!file.size||file.size>5*1024*1024)return errorJson("Bitte wähle ein Bild bis 5 MB.",422);
 if(!["image/jpeg","image/png","image/webp"].includes(file.type))return errorJson("Bitte wähle ein JPEG-, PNG- oder WebP-Bild.",422);
 let image:Buffer;
 try{
  const raster=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:20_000_000,failOn:"error"});
  const meta=await raster.metadata();if(!["jpeg","png","webp"].includes(meta.format??"")||(meta.pages??1)>1)throw new Error("image");
  // Strip source metadata and normalize to a small image before encryption.
  image=await raster.rotate().resize(512,512,{fit:"cover",withoutEnlargement:true}).jpeg({quality:82}).toBuffer();
 }catch{return errorJson("Profilbild konnte nicht gelesen werden.",422);}
 const encryptedBytes=new Uint8Array(encryptPrivateBytes(image));
 const photo=await prisma.profilePhoto.upsert({where:{userId:user.id},create:{userId:user.id,encryptedBytes},update:{encryptedBytes},select:{updatedAt:true}});
 return NextResponse.json({ok:true,photo},{headers});
}
export async function DELETE(request:Request){
 if(!isSameOrigin(request))return errorJson("Ungültige Anfrage.",403);
 const user=await requireApiUser();if(!user)return errorJson("Nicht angemeldet.",401);
 await prisma.profilePhoto.deleteMany({where:{userId:user.id}});
 return NextResponse.json({ok:true},{headers});
}

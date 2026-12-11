type Props = {
  src: string
  alt: string
}

export default function CertificateMat({ src, alt }: Props) {
  return <img src={src} alt={alt} loading="eager" decoding="sync" />
}

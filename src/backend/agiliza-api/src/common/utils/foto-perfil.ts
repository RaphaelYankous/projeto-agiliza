export function tipoFoto(foto: Buffer): string | null {
  return foto.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    ? 'image/png'
    : foto.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
      ? 'image/jpeg'
      : foto.subarray(0, 4).toString() === 'RIFF' && foto.subarray(8, 12).toString() === 'WEBP'
        ? 'image/webp' : null;
}

export function fotoPerfil(foto?: Buffer): string | null {
  if (!foto) return null;
  const tipo = tipoFoto(foto);
  return tipo ? `data:${tipo};base64,${foto.toString('base64')}` : null;
}

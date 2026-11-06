import { BadRequestException } from '@nestjs/common';

export const TAMANHO_MAXIMO_FOTO = 2 * 1024 * 1024;

export type ArquivoFoto = { buffer: Buffer; mimetype: string; size: number };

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

export function validarFoto(arquivo?: ArquivoFoto): Buffer {
  if (!arquivo?.buffer?.length) throw new BadRequestException('Selecione uma foto.');
  if (arquivo.size > TAMANHO_MAXIMO_FOTO) throw new BadRequestException('A foto deve ter no máximo 2 MB.');
  const tipo = tipoFoto(arquivo.buffer);
  if (!tipo || tipo !== arquivo.mimetype) {
    throw new BadRequestException('A foto deve ser um arquivo JPG, PNG ou WebP válido.');
  }
  return arquivo.buffer;
}

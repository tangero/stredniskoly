import { unstable_cache } from 'next/cache';
import { dotaz, jeDbNastavena } from './novinky-db';
import { vytvorChraneneCteniDb } from './db-ochrana';
import { potvrzeneUdaje } from './portal-profil';
import { TAG_PROFIL } from './portal-api';
import { getPortalSkolData, type PortalSkolData, type PortalZaznam } from './portal-skol';

// ============================================================================
// Potvrzené údaje profilu pro veřejné stránky (docs/portal-pro-skoly-2027.md,
// oddíl 4). Stejný vzor jako portal-verejne.ts: jeden dotaz pro celý web
// v cache s tagem, zápis školy i oprava redakce cache zneplatní. Platnost je
// stejná jako ISR stránky školy (12 hodin): kratší by ISR stránek škol a oborů
// zkrátila na tutéž hodnotu, žádná by po selhaném zneplatnění nechala starý
// údaj veřejně navždy.
//
// Bez databáze (build, náhled, lokální vývoj) a při jejím výpadku se čte
// public/portal_skol.json, tedy poslední vyexportovaný snímek. Stránka školy
// tak nikdy nespadne kvůli portálu a nezmizí z ní údaje.
// ============================================================================

const nactiUdaje = unstable_cache(
  async (): Promise<PortalSkolData> => potvrzeneUdaje({ dotaz }),
  ['portal-potvrzene-udaje'],
  { tags: [TAG_PROFIL], revalidate: 43200 },
);

const ctiUdaje = vytvorChraneneCteniDb<PortalSkolData>({
  jeDbNastavena,
  nacti: nactiUdaje,
  zaloha: getPortalSkolData,
  zpravaChyby: '❌ Portál: potvrzené údaje nejdou načíst',
});

export async function vsechnyPotvrzeneUdaje(): Promise<PortalSkolData> {
  return ctiUdaje();
}

export async function potvrzenyProfil(redizo: string): Promise<PortalZaznam | null> {
  return (await vsechnyPotvrzeneUdaje())[redizo] ?? null;
}

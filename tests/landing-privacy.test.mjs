import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clearLandingPreferences} from '../src/lib/landing-privacy.ts';
import {institutionalDocuments} from '../src/lib/institutional-content.ts';
import {translate} from '../src/lib/locale.ts';
import {translations} from '../src/lib/translations.ts';
test('limpeza remove somente tema e idioma, preservando dados de outros módulos',()=>{const data=new Map([['prisma-theme','dark'],['prisma-locale','es'],['internal-session','preserve']]);clearLandingPreferences({removeItem:key=>data.delete(key)});assert.deepEqual([...data],[['internal-session','preserve']]);});
test('falha de armazenamento é propagada para recuperação acessível da interface',()=>{assert.throws(()=>clearLandingPreferences({removeItem(){throw new Error('blocked');}}),/blocked/);});
test('políticas têm títulos e conteúdo traduzidos integralmente para inglês e espanhol',()=>{for(const doc of Object.values(institutionalDocuments)){for(const source of [doc.title,...doc.sections.flatMap(([,heading,body])=>[heading,body])]){for(const locale of ['en','es']){assert.ok(translations[source],source.slice(0,50));assert.equal(translate(source,locale),translations[source][locale==='en'?0:1]);}}}});

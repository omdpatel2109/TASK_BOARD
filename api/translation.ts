import { api } from "@/lib/api";
import type {Translation, CreateTranslation, TranslationEntity, DynamicLocale} from "@/features/i18n/types/translationType";

//information required to search for a translation
export interface TranslationQuery {
    entityType: TranslationEntity;
    entityId: string;
    field: string; //title, desc
    locale: DynamicLocale;
}

//Search whether translation of this task title already exists or not
export async function getTranslation(query: TranslationQuery) : Promise<Translation | null> {
    const response = await api.get<Translation[]>("/translations", {
        params: query,
    });
    return response.data[0] ?? null;
}

//Save the translated text in your backend - new translation
export async function createTranslation(translation: CreateTranslation): Promise<Translation> {
    const response = await api.post<Translation>("/translations", {
        ...translation,
        updatedAt: new Date().toISOString(),
    });
    return response.data;
}

//this use when existing title updated then need to translate that title 
export async function updateTranslation(id: string, translatedText: string, sourceText: string): Promise<Translation> {
    const response = await api.patch<Translation>(`/translations/${encodeURIComponent(id)}`, //converts special characters into a URL-safe format (%20)
        { translatedText, sourceText, updatedAt: new Date().toISOString() }
    );
    return response.data;
}
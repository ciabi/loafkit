import { redirect } from '@sveltejs/kit';
import { documents } from '../../docs';

export const load = () => redirect(307, documents[0].href);

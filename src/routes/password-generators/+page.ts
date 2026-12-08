import { redirect } from '@sveltejs/kit';

export const load = () => {
	redirect(301, '/password-generators/passphrase/');
};

export const prerender = true;

import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import Layout from '../Components/Layout';

export default function Auth({ mode }) {
    const register = mode === 'register';
    const [show, setShow] = useState(false);
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });

    function submit(e) {
        e.preventDefault();
        form.post(register ? '/register' : '/login', {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    }

    return (
        <Layout>
            <Head title={register ? 'Create an account' : 'Sign in'}/>
            <div className="site-width auth-page">
                <div className="auth-form-wrap" key={mode}>
                    <span className="section-eyebrow"><span className="small-line"/> YOUR PRIVATE COLLECTION</span>
                    <h1>{register ? 'Start your journal.' : 'Welcome back.'}</h1>
                    <p>{register ? 'Create an account to save artworks and add your own observations.' : 'Sign in to revisit the artworks and notes you have saved.'}</p>
                    <form className="auth-form" onSubmit={submit}>
                        {register && <div className="field"><label htmlFor="name">Name</label><input id="name" required autoComplete="name" maxLength={80} value={form.data.name} onChange={e => form.setData('name', e.target.value)}/>{form.errors.name && <p className="error-text" role="alert">{form.errors.name}</p>}</div>}
                        <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" required autoComplete="email" maxLength={255} value={form.data.email} onChange={e => form.setData('email', e.target.value)}/>{form.errors.email && <p className="error-text" role="alert">{form.errors.email}</p>}</div>
                        <div className="field"><label htmlFor="password">Password</label><div className="password-field"><input id="password" type={show ? 'text' : 'password'} required autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} maxLength={72} value={form.data.password} onChange={e => form.setData('password', e.target.value)}/><button type="button" className="icon-button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div>{register && <span className="field-caption">At least 8 characters.</span>}{form.errors.password && <p className="error-text" role="alert">{form.errors.password}</p>}</div>
                        {register && <div className="field"><label htmlFor="password_confirmation">Confirm password</label><input id="password_confirmation" type={show ? 'text' : 'password'} required autoComplete="new-password" maxLength={72} value={form.data.password_confirmation} onChange={e => form.setData('password_confirmation', e.target.value)}/>{form.errors.password_confirmation && <p className="error-text" role="alert">{form.errors.password_confirmation}</p>}</div>}
                        <button type="submit" className="button button-dark auth-submit" disabled={form.processing}>{form.processing ? 'Please wait…' : (register ? 'Create account' : 'Sign in')} <ArrowRight size={18}/></button>
                    </form>
                    <p className="auth-switch">{register ? 'Already have an account?' : 'New to Artline?'} <Link href={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
                </div>
                <figure className="auth-art"><img src="/artworks/120286.jpg" alt="Roses in a Vase" loading="eager"/><figcaption>Roses in a Vase, c. 1890 · Cleveland Museum of Art (CC0)</figcaption></figure>
            </div>
        </Layout>
    );
}

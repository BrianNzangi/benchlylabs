import {Form, Link} from '@inertiajs/react';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';

export default function CategoryForm({admin, category, mode}: any) {
    const edit = mode === 'edit';

    return <AdminLayout admin={admin} title={edit ? 'Edit Article Category' : 'Create Article Category'}>
        <div className="mb-6 text-sm text-slate-500"><Link href="/admin/content/categories">Admin / Categories</Link> / {edit ? 'Edit' : 'Create'}</div>
        <h1 className="text-2xl font-bold">{edit ? 'Edit Article Category' : 'Create Article Category'}</h1>
        <p className="mt-2 text-slate-600">Organize related guides and tutorials on the public blog.</p>
        <Form action={edit ? `/admin/content/categories/${category.id}` : '/admin/content/categories'} method={edit ? 'put' : 'post'} className="mt-6 grid max-w-2xl gap-5 rounded-xl border bg-white p-6">
            {({processing, errors}) => <>
                <Field label="Name" htmlFor="category-name" error={errors.name}><Input id="category-name" defaultValue={category?.name} name="name" required placeholder="Name"/></Field>
                <Field label="Slug" htmlFor="category-slug" error={errors.slug}><Input id="category-slug" defaultValue={category?.slug} name="slug" required placeholder="slug"/></Field>
                <Field label="Description" htmlFor="category-description" error={errors.description}><Textarea id="category-description" defaultValue={category?.description} name="description" placeholder="Description"/></Field>
                <div className="flex gap-3">
                    <Button type="submit" disabled={processing}>{edit ? 'Save Changes' : 'Create Category'}</Button>
                    <Button asChild variant="outline"><Link href="/admin/content/categories">Cancel</Link></Button>
                </div>
            </>}
        </Form>
    </AdminLayout>;
}

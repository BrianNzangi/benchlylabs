import '../css/app.css';
import type {ComponentType} from 'react';
import {createInertiaApp} from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import {renderToString} from 'react-dom/server';

const pages = import.meta.glob('./pages/**/*.tsx');

createServer(page => createInertiaApp({
    page,
    render: renderToString,
    title: title => title,
    resolve: async name => {
        const module = await pages[`./pages/${name}.tsx`]() as {default: ComponentType};

        return module.default;
    },
    setup: ({App, props}) => <App {...props}/>,
}));

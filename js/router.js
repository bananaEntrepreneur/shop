import { matchPath } from '../lib/matchPath';

window.App = window.App || {};

App.Router = (() => {
    const routes = [];
    let outlet;

    function register(pattern, view) {
        routes.push({ pattern, view });
    }

    function findRoute(path) {
        for (const route of routes) {
            const params = matchPath(route.pattern, path);
            if (params) return { view: route.view, params };
        }
        return null;
    }

    function render() {
        const [hashPath, queryString = ''] = location.hash.slice(1).split('?');
        const path = hashPath || '/';
        const route = findRoute(path);
        const result = route.view({ params: route.params, query: new URLSearchParams(queryString) });

        if (result.redirect) {
            location.replace('#' + result.redirect);
            return;
        }

        outlet.innerHTML = result.html;
        document.title = result.title ? `${result.title} · Shop` : 'Shop';
        if (result.mount) result.mount(outlet);
    }

    function navigate(path, query) {
        const queryString = query ? new URLSearchParams(query).toString() : '';
        location.hash = '#' + path + (queryString ? '?' + queryString : '');
    }

    function start(element) {
        outlet = element;
        render();
    }

    function stop() {
        outlet = null;
    }

    return { register, navigate, refresh: render, start, stop };
})();

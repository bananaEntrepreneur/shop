import './dom';
import './validate';
import './store';
import './router';
import './form';
import './views/catalog';
import './views/categories';
import './views/detail';
import './views/productForm';
import './views/notFound';

const { Router, Views } = window.App;

Router.register('/catalog', Views.catalog);
Router.register('/categories', Views.categories);
Router.register('/product/new', Views.productForm);
Router.register('/product/:id/edit', Views.productForm);
Router.register('/product/:id', Views.detail);
Router.register('*', Views.notFound);

export const renderCatalog = Router.start;
export const unmountCatalog = Router.stop;

import './dom';
import './validate';
import './store';
import './router';
import './form';
import './views/categories';
import './views/productForm';
import './views/notFound';

const { Router, Views } = window.App;

Router.register('/categories', Views.categories);
Router.register('/product/new', Views.productForm);
Router.register('/product/:id/edit', Views.productForm);
Router.register('*', Views.notFound);

export const store = window.App.Store;
export const navigate = Router.navigate;
export const renderCatalog = Router.start;
export const unmountCatalog = Router.stop;

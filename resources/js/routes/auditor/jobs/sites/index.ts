import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::store
* @see app/Http/Controllers/AuditorBusinessSiteController.php:21
* @route '/auditor/jobs/{assignment}/sites'
*/
export const store = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/sites',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::store
* @see app/Http/Controllers/AuditorBusinessSiteController.php:21
* @route '/auditor/jobs/{assignment}/sites'
*/
store.url = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { assignment: args }
    }

    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
    }

    return store.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::store
* @see app/Http/Controllers/AuditorBusinessSiteController.php:21
* @route '/auditor/jobs/{assignment}/sites'
*/
store.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::store
* @see app/Http/Controllers/AuditorBusinessSiteController.php:21
* @route '/auditor/jobs/{assignment}/sites'
*/
const storeForm = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::store
* @see app/Http/Controllers/AuditorBusinessSiteController.php:21
* @route '/auditor/jobs/{assignment}/sites'
*/
storeForm.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::close
* @see app/Http/Controllers/AuditorBusinessSiteController.php:30
* @route '/auditor/jobs/{assignment}/sites/{site}/close'
*/
export const close = (args: { assignment: string | number, site: string | number } | [assignment: string | number, site: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: close.url(args, options),
    method: 'post',
})

close.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/sites/{site}/close',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::close
* @see app/Http/Controllers/AuditorBusinessSiteController.php:30
* @route '/auditor/jobs/{assignment}/sites/{site}/close'
*/
close.url = (args: { assignment: string | number, site: string | number } | [assignment: string | number, site: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            site: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        site: args.site,
    }

    return close.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::close
* @see app/Http/Controllers/AuditorBusinessSiteController.php:30
* @route '/auditor/jobs/{assignment}/sites/{site}/close'
*/
close.post = (args: { assignment: string | number, site: string | number } | [assignment: string | number, site: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: close.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::close
* @see app/Http/Controllers/AuditorBusinessSiteController.php:30
* @route '/auditor/jobs/{assignment}/sites/{site}/close'
*/
const closeForm = (args: { assignment: string | number, site: string | number } | [assignment: string | number, site: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: close.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorBusinessSiteController::close
* @see app/Http/Controllers/AuditorBusinessSiteController.php:30
* @route '/auditor/jobs/{assignment}/sites/{site}/close'
*/
closeForm.post = (args: { assignment: string | number, site: string | number } | [assignment: string | number, site: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: close.url(args, options),
    method: 'post',
})

close.form = closeForm

const sites = {
    store: Object.assign(store, store),
    close: Object.assign(close, close),
}

export default sites
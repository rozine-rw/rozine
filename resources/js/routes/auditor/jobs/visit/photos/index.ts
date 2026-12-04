import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorFlashVisitController::store
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
export const store = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/visit/photos',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::store
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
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
* @see \App\Http\Controllers\AuditorFlashVisitController::store
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
store.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::store
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
const storeForm = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::store
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
storeForm.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
export const show = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/auditor/jobs/{assignment}/visit/photos/{photo}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
show.url = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            photo: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        photo: args.photo,
    }

    return show.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
show.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
show.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
const showForm = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showForm.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::show
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showForm.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const photos = {
    store: Object.assign(store, store),
    show: Object.assign(show, show),
}

export default photos
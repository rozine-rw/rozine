import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\RoleAccessRequestController::store
* @see app/Http/Controllers/RoleAccessRequestController.php:37
* @route '/identity/access-requests'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/identity/access-requests',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RoleAccessRequestController::store
* @see app/Http/Controllers/RoleAccessRequestController.php:37
* @route '/identity/access-requests'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RoleAccessRequestController::store
* @see app/Http/Controllers/RoleAccessRequestController.php:37
* @route '/identity/access-requests'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::store
* @see app/Http/Controllers/RoleAccessRequestController.php:37
* @route '/identity/access-requests'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::store
* @see app/Http/Controllers/RoleAccessRequestController.php:37
* @route '/identity/access-requests'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/access-requests',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::index
* @see app/Http/Controllers/RoleAccessRequestController.php:51
* @route '/admin/access-requests'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\RoleAccessRequestController::grant
* @see app/Http/Controllers/RoleAccessRequestController.php:76
* @route '/admin/access-requests/{accessRequest}/grant'
*/
export const grant = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: grant.url(args, options),
    method: 'post',
})

grant.definition = {
    methods: ["post"],
    url: '/admin/access-requests/{accessRequest}/grant',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RoleAccessRequestController::grant
* @see app/Http/Controllers/RoleAccessRequestController.php:76
* @route '/admin/access-requests/{accessRequest}/grant'
*/
grant.url = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { accessRequest: args }
    }

    if (Array.isArray(args)) {
        args = {
            accessRequest: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        accessRequest: args.accessRequest,
    }

    return grant.definition.url
            .replace('{accessRequest}', parsedArgs.accessRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RoleAccessRequestController::grant
* @see app/Http/Controllers/RoleAccessRequestController.php:76
* @route '/admin/access-requests/{accessRequest}/grant'
*/
grant.post = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: grant.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::grant
* @see app/Http/Controllers/RoleAccessRequestController.php:76
* @route '/admin/access-requests/{accessRequest}/grant'
*/
const grantForm = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: grant.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::grant
* @see app/Http/Controllers/RoleAccessRequestController.php:76
* @route '/admin/access-requests/{accessRequest}/grant'
*/
grantForm.post = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: grant.url(args, options),
    method: 'post',
})

grant.form = grantForm

/**
* @see \App\Http\Controllers\RoleAccessRequestController::decline
* @see app/Http/Controllers/RoleAccessRequestController.php:95
* @route '/admin/access-requests/{accessRequest}/decline'
*/
export const decline = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
})

decline.definition = {
    methods: ["post"],
    url: '/admin/access-requests/{accessRequest}/decline',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RoleAccessRequestController::decline
* @see app/Http/Controllers/RoleAccessRequestController.php:95
* @route '/admin/access-requests/{accessRequest}/decline'
*/
decline.url = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { accessRequest: args }
    }

    if (Array.isArray(args)) {
        args = {
            accessRequest: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        accessRequest: args.accessRequest,
    }

    return decline.definition.url
            .replace('{accessRequest}', parsedArgs.accessRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RoleAccessRequestController::decline
* @see app/Http/Controllers/RoleAccessRequestController.php:95
* @route '/admin/access-requests/{accessRequest}/decline'
*/
decline.post = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::decline
* @see app/Http/Controllers/RoleAccessRequestController.php:95
* @route '/admin/access-requests/{accessRequest}/decline'
*/
const declineForm = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RoleAccessRequestController::decline
* @see app/Http/Controllers/RoleAccessRequestController.php:95
* @route '/admin/access-requests/{accessRequest}/decline'
*/
declineForm.post = (args: { accessRequest: string | number } | [accessRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
})

decline.form = declineForm

const RoleAccessRequestController = { store, index, grant, decline }

export default RoleAccessRequestController
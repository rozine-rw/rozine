import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffActivityController::request
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
export const request = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: request.url(options),
    method: 'post',
})

request.definition = {
    methods: ["post"],
    url: '/admin/activity/exports',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffActivityController::request
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
request.url = (options?: RouteQueryOptions) => {
    return request.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::request
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
request.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: request.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffActivityController::request
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
const requestForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: request.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffActivityController::request
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
requestForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: request.url(options),
    method: 'post',
})

request.form = requestForm

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
export const download = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/admin/activity/exports/{export}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
download.url = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { export: args }
    }

    if (Array.isArray(args)) {
        args = {
            export: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        export: args.export,
    }

    return download.definition.url
            .replace('{export}', parsedArgs.export.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
download.get = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
download.head = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
const downloadForm = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
downloadForm.get = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::download
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
downloadForm.head = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

download.form = downloadForm

const exports = {
    request: Object.assign(request, request),
    download: Object.assign(download, download),
}

export default exports
import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import licence from './licence'
import independence from './independence'
/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/auditors',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::index
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:57
* @route '/admin/auditors'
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
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
export const show = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/auditors/{auditor}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
show.url = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { auditor: args }
    }

    if (Array.isArray(args)) {
        args = {
            auditor: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        auditor: args.auditor,
    }

    return show.definition.url
            .replace('{auditor}', parsedArgs.auditor.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
show.get = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
show.head = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
const showForm = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
showForm.get = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::show
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:67
* @route '/admin/auditors/{auditor}'
*/
showForm.head = (args: { auditor: string | number } | [auditor: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const auditors = {
    index: Object.assign(index, index),
    show: Object.assign(show, show),
    licence: Object.assign(licence, licence),
    independence: Object.assign(independence, independence),
}

export default auditors
import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
export const records = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: records.url(options),
    method: 'get',
})

records.definition = {
    methods: ["get","head"],
    url: '/admin/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
records.url = (options?: RouteQueryOptions) => {
    return records.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
records.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: records.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
records.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: records.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
const recordsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: records.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
recordsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: records.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSearchController::records
* @see app/Http/Controllers/StaffSearchController.php:19
* @route '/admin/search'
*/
recordsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: records.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

records.form = recordsForm

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
export const settings = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

settings.definition = {
    methods: ["get","head"],
    url: '/admin/search/settings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
settings.url = (options?: RouteQueryOptions) => {
    return settings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
settings.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
settings.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: settings.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
const settingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
settingsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSearchController::settings
* @see app/Http/Controllers/StaffSearchController.php:26
* @route '/admin/search/settings'
*/
settingsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

settings.form = settingsForm

const search = {
    records: Object.assign(records, records),
    settings: Object.assign(settings, settings),
}

export default search
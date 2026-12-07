import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import exports from './exports'
/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/activity',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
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

const events = {
    index: Object.assign(index, index),
    exports: Object.assign(exports, exports),
}

export default events
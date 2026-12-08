import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\PersonalDataController::store
* @see app/Http/Controllers/Settings/PersonalDataController.php:31
* @route '/settings/personal-data'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/settings/personal-data',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::store
* @see app/Http/Controllers/Settings/PersonalDataController.php:31
* @route '/settings/personal-data'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::store
* @see app/Http/Controllers/Settings/PersonalDataController.php:31
* @route '/settings/personal-data'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::store
* @see app/Http/Controllers/Settings/PersonalDataController.php:31
* @route '/settings/personal-data'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::store
* @see app/Http/Controllers/Settings/PersonalDataController.php:31
* @route '/settings/personal-data'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
export const copy = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: copy.url(options),
    method: 'get',
})

copy.definition = {
    methods: ["get","head"],
    url: '/settings/personal-data/copy',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
copy.url = (options?: RouteQueryOptions) => {
    return copy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
copy.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: copy.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
copy.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: copy.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
const copyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: copy.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
copyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: copy.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Settings\PersonalDataController::copy
* @see app/Http/Controllers/Settings/PersonalDataController.php:47
* @route '/settings/personal-data/copy'
*/
copyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: copy.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

copy.form = copyForm

const personalData = {
    store: Object.assign(store, store),
    copy: Object.assign(copy, copy),
}

export default personalData
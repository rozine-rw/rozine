import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::choose
* @see app/Http/Controllers/InvestorNearbyAlertController.php:28
* @route '/investor/nearby-alerts/settings'
*/
export const choose = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: choose.url(options),
    method: 'put',
})

choose.definition = {
    methods: ["put"],
    url: '/investor/nearby-alerts/settings',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::choose
* @see app/Http/Controllers/InvestorNearbyAlertController.php:28
* @route '/investor/nearby-alerts/settings'
*/
choose.url = (options?: RouteQueryOptions) => {
    return choose.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::choose
* @see app/Http/Controllers/InvestorNearbyAlertController.php:28
* @route '/investor/nearby-alerts/settings'
*/
choose.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: choose.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::choose
* @see app/Http/Controllers/InvestorNearbyAlertController.php:28
* @route '/investor/nearby-alerts/settings'
*/
const chooseForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: choose.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::choose
* @see app/Http/Controllers/InvestorNearbyAlertController.php:28
* @route '/investor/nearby-alerts/settings'
*/
chooseForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: choose.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

choose.form = chooseForm

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
export const locations = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: locations.url(options),
    method: 'get',
})

locations.definition = {
    methods: ["get","head"],
    url: '/investor/nearby-alerts/locations',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
locations.url = (options?: RouteQueryOptions) => {
    return locations.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
locations.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: locations.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
locations.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: locations.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
const locationsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: locations.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
locationsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: locations.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::locations
* @see app/Http/Controllers/InvestorNearbyAlertController.php:35
* @route '/investor/nearby-alerts/locations'
*/
locationsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: locations.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

locations.form = locationsForm

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::near
* @see app/Http/Controllers/InvestorNearbyAlertController.php:43
* @route '/investor/nearby-alerts'
*/
export const near = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: near.url(options),
    method: 'post',
})

near.definition = {
    methods: ["post"],
    url: '/investor/nearby-alerts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::near
* @see app/Http/Controllers/InvestorNearbyAlertController.php:43
* @route '/investor/nearby-alerts'
*/
near.url = (options?: RouteQueryOptions) => {
    return near.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::near
* @see app/Http/Controllers/InvestorNearbyAlertController.php:43
* @route '/investor/nearby-alerts'
*/
near.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: near.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::near
* @see app/Http/Controllers/InvestorNearbyAlertController.php:43
* @route '/investor/nearby-alerts'
*/
const nearForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: near.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::near
* @see app/Http/Controllers/InvestorNearbyAlertController.php:43
* @route '/investor/nearby-alerts'
*/
nearForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: near.url(options),
    method: 'post',
})

near.form = nearForm

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::opened
* @see app/Http/Controllers/InvestorNearbyAlertController.php:53
* @route '/investor/nearby-alerts/{alert}/opened'
*/
export const opened = (args: { alert: string | number } | [alert: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: opened.url(args, options),
    method: 'post',
})

opened.definition = {
    methods: ["post"],
    url: '/investor/nearby-alerts/{alert}/opened',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::opened
* @see app/Http/Controllers/InvestorNearbyAlertController.php:53
* @route '/investor/nearby-alerts/{alert}/opened'
*/
opened.url = (args: { alert: string | number } | [alert: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { alert: args }
    }

    if (Array.isArray(args)) {
        args = {
            alert: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        alert: args.alert,
    }

    return opened.definition.url
            .replace('{alert}', parsedArgs.alert.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::opened
* @see app/Http/Controllers/InvestorNearbyAlertController.php:53
* @route '/investor/nearby-alerts/{alert}/opened'
*/
opened.post = (args: { alert: string | number } | [alert: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: opened.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::opened
* @see app/Http/Controllers/InvestorNearbyAlertController.php:53
* @route '/investor/nearby-alerts/{alert}/opened'
*/
const openedForm = (args: { alert: string | number } | [alert: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: opened.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorNearbyAlertController::opened
* @see app/Http/Controllers/InvestorNearbyAlertController.php:53
* @route '/investor/nearby-alerts/{alert}/opened'
*/
openedForm.post = (args: { alert: string | number } | [alert: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: opened.url(args, options),
    method: 'post',
})

opened.form = openedForm

const nearby = {
    choose: Object.assign(choose, choose),
    locations: Object.assign(locations, locations),
    near: Object.assign(near, near),
    opened: Object.assign(opened, opened),
}

export default nearby
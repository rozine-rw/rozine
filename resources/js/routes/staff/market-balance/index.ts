import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/market-balance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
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

const marketBalance = {
    index: Object.assign(index, index),
}

export default marketBalance
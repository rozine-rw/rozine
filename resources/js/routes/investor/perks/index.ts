import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import uses from './uses'
/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
export const scan = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: scan.url(options),
    method: 'get',
})

scan.definition = {
    methods: ["get","head"],
    url: '/investor/perks/scan',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
scan.url = (options?: RouteQueryOptions) => {
    return scan.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
scan.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: scan.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
scan.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: scan.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
const scanForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: scan.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
scanForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: scan.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scan
* @see app/Http/Controllers/InvestorPerkUseController.php:36
* @route '/investor/perks/scan'
*/
scanForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: scan.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

scan.form = scanForm

const perks = {
    scan: Object.assign(scan, scan),
    uses: Object.assign(uses, uses),
}

export default perks
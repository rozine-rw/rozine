import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/sandbox-measures',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:22
* @route '/admin/sandbox-measures'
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

const sandboxMeasures = {
    index: Object.assign(index, index),
}

export default sandboxMeasures
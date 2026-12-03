import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
const index8726ce07a177c5d66af63cc44820e1cd = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index8726ce07a177c5d66af63cc44820e1cd.url(options),
    method: 'get',
})

index8726ce07a177c5d66af63cc44820e1cd.definition = {
    methods: ["get","head"],
    url: '/api/v1/staff/activity',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
index8726ce07a177c5d66af63cc44820e1cd.url = (options?: RouteQueryOptions) => {
    return index8726ce07a177c5d66af63cc44820e1cd.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
index8726ce07a177c5d66af63cc44820e1cd.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index8726ce07a177c5d66af63cc44820e1cd.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
index8726ce07a177c5d66af63cc44820e1cd.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index8726ce07a177c5d66af63cc44820e1cd.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
const index8726ce07a177c5d66af63cc44820e1cdForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index8726ce07a177c5d66af63cc44820e1cd.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
index8726ce07a177c5d66af63cc44820e1cdForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index8726ce07a177c5d66af63cc44820e1cd.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/api/v1/staff/activity'
*/
index8726ce07a177c5d66af63cc44820e1cdForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index8726ce07a177c5d66af63cc44820e1cd.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index8726ce07a177c5d66af63cc44820e1cd.form = index8726ce07a177c5d66af63cc44820e1cdForm
/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
const index683bf58d8794f19f8147b54b83f171e7 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index683bf58d8794f19f8147b54b83f171e7.url(options),
    method: 'get',
})

index683bf58d8794f19f8147b54b83f171e7.definition = {
    methods: ["get","head"],
    url: '/admin/activity',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index683bf58d8794f19f8147b54b83f171e7.url = (options?: RouteQueryOptions) => {
    return index683bf58d8794f19f8147b54b83f171e7.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index683bf58d8794f19f8147b54b83f171e7.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index683bf58d8794f19f8147b54b83f171e7.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index683bf58d8794f19f8147b54b83f171e7.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index683bf58d8794f19f8147b54b83f171e7.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
const index683bf58d8794f19f8147b54b83f171e7Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index683bf58d8794f19f8147b54b83f171e7.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index683bf58d8794f19f8147b54b83f171e7Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index683bf58d8794f19f8147b54b83f171e7.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::index
* @see app/Http/Controllers/StaffActivityController.php:30
* @route '/admin/activity'
*/
index683bf58d8794f19f8147b54b83f171e7Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index683bf58d8794f19f8147b54b83f171e7.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index683bf58d8794f19f8147b54b83f171e7.form = index683bf58d8794f19f8147b54b83f171e7Form

/**
* Multiple routes resolve to \App\Http\Controllers\StaffActivityController::index, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `index['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const index = {
    '/api/v1/staff/activity': index8726ce07a177c5d66af63cc44820e1cd,
    '/admin/activity': index683bf58d8794f19f8147b54b83f171e7,
}

/**
* @see \App\Http\Controllers\StaffActivityController::requestExport
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
export const requestExport = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestExport.url(options),
    method: 'post',
})

requestExport.definition = {
    methods: ["post"],
    url: '/admin/activity/exports',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffActivityController::requestExport
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
requestExport.url = (options?: RouteQueryOptions) => {
    return requestExport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::requestExport
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
requestExport.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestExport.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffActivityController::requestExport
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
const requestExportForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: requestExport.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffActivityController::requestExport
* @see app/Http/Controllers/StaffActivityController.php:66
* @route '/admin/activity/exports'
*/
requestExportForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: requestExport.url(options),
    method: 'post',
})

requestExport.form = requestExportForm

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
export const exportMethod = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportMethod.url(args, options),
    method: 'get',
})

exportMethod.definition = {
    methods: ["get","head"],
    url: '/admin/activity/exports/{export}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
exportMethod.url = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return exportMethod.definition.url
            .replace('{export}', parsedArgs.export.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
exportMethod.get = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportMethod.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
exportMethod.head = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportMethod.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
const exportMethodForm = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportMethod.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
exportMethodForm.get = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportMethod.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffActivityController::exportMethod
* @see app/Http/Controllers/StaffActivityController.php:86
* @route '/admin/activity/exports/{export}'
*/
exportMethodForm.head = (args: { export: string | number } | [exportParam: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

exportMethod.form = exportMethodForm

const StaffActivityController = { index, requestExport, exportMethod, export: exportMethod }

export default StaffActivityController
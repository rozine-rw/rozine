import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:28
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
export const assign = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: assign.url(args, options),
    method: 'post',
})

assign.definition = {
    methods: ["post"],
    url: '/admin/exceptions/{kind}/{subject}/assign',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:28
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
assign.url = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            kind: args[0],
            subject: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
        subject: args.subject,
    }

    return assign.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace('{subject}', parsedArgs.subject.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:28
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
assign.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: assign.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:28
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
const assignForm = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assign.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:28
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
assignForm.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assign.url(args, options),
    method: 'post',
})

assign.form = assignForm

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:33
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
export const escalate = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: escalate.url(args, options),
    method: 'post',
})

escalate.definition = {
    methods: ["post"],
    url: '/admin/exceptions/{kind}/{subject}/escalate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:33
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
escalate.url = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            kind: args[0],
            subject: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
        subject: args.subject,
    }

    return escalate.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace('{subject}', parsedArgs.subject.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:33
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
escalate.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: escalate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:33
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
const escalateForm = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: escalate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:33
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
escalateForm.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: escalate.url(args, options),
    method: 'post',
})

escalate.form = escalateForm

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:38
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
export const resolve = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resolve.url(args, options),
    method: 'post',
})

resolve.definition = {
    methods: ["post"],
    url: '/admin/exceptions/{kind}/{subject}/resolve',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:38
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
resolve.url = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            kind: args[0],
            subject: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
        subject: args.subject,
    }

    return resolve.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace('{subject}', parsedArgs.subject.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:38
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
resolve.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resolve.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:38
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
const resolveForm = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resolve.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:38
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
resolveForm.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resolve.url(args, options),
    method: 'post',
})

resolve.form = resolveForm

const StaffExceptionActionController = { assign, escalate, resolve }

export default StaffExceptionActionController